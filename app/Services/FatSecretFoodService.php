<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * FatSecret Platform REST API — foods search v5 + food get v5.
 *
 * @see https://platform.fatsecret.com/docs/v5/foods.search
 * @see https://platform.fatsecret.com/docs/v5/food.get
 */
final class FatSecretFoodService
{
    /** foods.search v5 — requires OAuth scope `premier` (see FatSecret Platform docs). */
    private const SEARCH_PATH_V5 = '/foods/search/v5';

    /** foods.search v1 — works with OAuth scope `basic`. */
    private const SEARCH_PATH_V1 = '/foods/search/v1';

    private const FOOD_PATH = '/food/v5';

    /**
     * Live foods.search v5 only — returns full food objects (images, attributes, servings) per FatSecret JSON shape.
     *
     * @return list<array<string, mixed>>
     */
    public function searchFoods(string $query, int $page = 0, int $maxResults = 20): array
    {
        $query = trim($query);
        if ($query === '') {
            return [];
        }

        $maxResults = max(1, min(50, $maxResults));
        $page = max(0, $page);

        return $this->usesPremierFoodSearchScope()
            ? $this->searchFoodsV5($query, $page, $maxResults)
            : $this->searchFoodsV1($query, $page, $maxResults);
    }

    /**
     * foods.search v5 — full food rows (sub-categories, images, attributes) when the access token has scope `premier`.
     */
    private function searchFoodsV5(string $query, int $page, int $maxResults): array
    {
        $url = rtrim((string) config('services.fatsecret.api_base'), '/').self::SEARCH_PATH_V5;

        $queryParams = [
            'search_expression' => $query,
            'page_number' => $page,
            'max_results' => $maxResults,
            'format' => 'json',
            'region' => (string) config('services.fatsecret.region', 'GB'),
            'language' => (string) config('services.fatsecret.language', 'en'),
            'include_sub_categories' => 'true',
            'include_food_images' => 'true',
            'include_food_attributes' => 'true',
        ];

        $timeout = (int) config('services.fatsecret.timeout', 25);

        $response = $this->getJsonWithTokenRetry(
            fn (string $token) => Http::timeout($timeout)
                ->withToken($token)
                ->acceptJson()
                ->get($url, $queryParams),
        );

        if (! $response->successful()) {
            Log::warning('FatSecret foods.search v5 failed', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            throw new \RuntimeException('FatSecret search failed.');
        }

        /** @var array<string, mixed>|null $json */
        $json = $response->json();

        if ($this->hasFatSecretApiError($json)) {
            throw new \RuntimeException($this->fatSecretApiErrorMessage($json));
        }

        return $this->normalizeSearchResponse($json);
    }

    /**
     * foods.search v1 — works with OAuth scope `basic` (no sub-categories/images in the search response).
     *
     * @see https://platform.fatsecret.com/docs/v1/foods.search
     */
    private function searchFoodsV1(string $query, int $page, int $maxResults): array
    {
        $url = rtrim((string) config('services.fatsecret.api_base'), '/').self::SEARCH_PATH_V1;

        $queryParams = [
            'search_expression' => $query,
            'page_number' => $page,
            'max_results' => $maxResults,
            'format' => 'json',
        ];

        $timeout = (int) config('services.fatsecret.timeout', 25);

        $response = $this->getJsonWithTokenRetry(
            fn (string $token) => Http::timeout($timeout)
                ->withToken($token)
                ->acceptJson()
                ->get($url, $queryParams),
        );

        if (! $response->successful()) {
            Log::warning('FatSecret foods.search v1 failed', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            throw new \RuntimeException('FatSecret search failed.');
        }

        /** @var array<string, mixed>|null $json */
        $json = $response->json();

        if ($this->hasFatSecretApiError($json)) {
            throw new \RuntimeException($this->fatSecretApiErrorMessage($json));
        }

        return $this->normalizeV1SearchResponse($json);
    }

    private function usesPremierFoodSearchScope(): bool
    {
        return strcasecmp((string) config('services.fatsecret.scope', 'basic'), 'premier') === 0;
    }

    /**
     * @param  array<string, mixed>  $json
     * @return list<array<string, mixed>>
     */
    private function normalizeV1SearchResponse(array $json): array
    {
        $foods = $json['foods'] ?? null;
        if (! is_array($foods)) {
            return [];
        }

        $food = $foods['food'] ?? null;
        if ($food === null) {
            return [];
        }

        $list = isset($food[0]) ? $food : [$food];
        $out = [];

        foreach ($list as $row) {
            if (! is_array($row)) {
                continue;
            }

            $hit = $this->buildFullFoodSearchHitFromApiRow($row);
            if ($hit !== null) {
                $out[] = $hit;
            }
        }

        return $out;
    }

    /**
     * food.get v5 in the same shape as foods.search hits — used after pick to load images/sub-categories when search was v1.
     *
     * Tries Premier include flags first, then falls back to a minimal request (basic scope).
     *
     * @return array<string, mixed>
     */
    public function getFoodSearchHit(string $foodId): array
    {
        $foodId = trim($foodId);
        if ($foodId === '') {
            throw new \InvalidArgumentException('food_id is required.');
        }

        $url = rtrim((string) config('services.fatsecret.api_base'), '/').self::FOOD_PATH;
        $timeout = (int) config('services.fatsecret.timeout', 25);

        $attempts = [
            [
                'food_id' => $foodId,
                'format' => 'json',
                'include_sub_categories' => 'true',
                'include_food_images' => 'true',
                'include_food_attributes' => 'true',
            ],
            [
                'food_id' => $foodId,
                'format' => 'json',
            ],
        ];

        $lastHttpStatus = null;

        foreach ($attempts as $queryParams) {
            $response = $this->getJsonWithTokenRetry(
                fn (string $token) => Http::timeout($timeout)
                    ->withToken($token)
                    ->acceptJson()
                    ->get($url, $queryParams),
            );

            if (! $response->successful()) {
                $lastHttpStatus = $response->status();
                Log::warning('FatSecret food.get attempt failed', [
                    'status' => $response->status(),
                    'query_keys' => array_keys($queryParams),
                ]);

                continue;
            }

            /** @var array<string, mixed>|null $json */
            $json = $response->json();

            if ($this->hasFatSecretApiError($json)) {
                $msg = $this->fatSecretApiErrorMessage($json);
                $code = is_array($json['error'] ?? null) ? (int) ($json['error']['code'] ?? 0) : 0;
                if ($code === 14 || stripos($msg, 'premier') !== false) {
                    continue;
                }

                throw new \RuntimeException($msg);
            }

            $food = $json['food'] ?? null;
            if (! is_array($food)) {
                throw new \RuntimeException('Unexpected FatSecret food response.');
            }

            $hit = $this->buildFullFoodSearchHitFromApiRow($food);
            if ($hit === null) {
                throw new \RuntimeException('Unexpected FatSecret food response.');
            }

            return $hit;
        }

        if ($lastHttpStatus !== null) {
            Log::warning('FatSecret food.get exhausted attempts', ['last_status' => $lastHttpStatus]);
        }

        throw new \RuntimeException('FatSecret food details failed.');
    }

    /**
     * FatSecret often returns HTTP 200 with a JSON error object (e.g. invalid IP).
     *
     * @param  array<string, mixed>|null  $json
     */
    private function hasFatSecretApiError(?array $json): bool
    {
        if ($json === null) {
            return false;
        }

        return isset($json['error']) && is_array($json['error']);
    }

    /**
     * @param  array<string, mixed>|null  $json
     */
    private function fatSecretApiErrorMessage(?array $json): string
    {
        if ($json === null) {
            return 'FatSecret API returned an empty response.';
        }

        $err = $json['error'] ?? null;
        if (! is_array($err)) {
            return 'FatSecret API returned an error.';
        }

        $msg = $err['message'] ?? null;

        return is_string($msg) && $msg !== '' ? $msg : 'FatSecret API returned an error.';
    }

    /**
     * Retry once after clearing cached token if FatSecret returns 401 (expired / revoked).
     *
     * @param  callable(string): Response  $request
     */
    private function getJsonWithTokenRetry(callable $request): Response
    {
        $response = $request($this->bearerToken());
        if ($response->status() === 401) {
            Cache::forget('fatsecret.oauth2.access_token');
            $response = $request($this->bearerToken());
        }

        return $response;
    }

    private function bearerToken(): string
    {
        $cached = Cache::get('fatsecret.oauth2.access_token');
        if (is_string($cached) && $cached !== '') {
            return $cached;
        }

        $clientId = config('services.fatsecret.client_id');
        $clientSecret = config('services.fatsecret.client_secret');

        if (! is_string($clientId) || $clientId === '' || ! is_string($clientSecret) || $clientSecret === '') {
            throw new \RuntimeException('FatSecret client credentials are not configured.');
        }

        $tokenUrl = (string) config('services.fatsecret.token_url');
        $scope = (string) config('services.fatsecret.scope', 'basic');
        $maxTtl = (int) config('services.fatsecret.token_cache_seconds', 82800);

        $res = Http::asForm()
            ->withBasicAuth($clientId, $clientSecret)
            ->timeout((int) config('services.fatsecret.timeout', 25))
            ->post($tokenUrl, [
                'grant_type' => 'client_credentials',
                'scope' => $scope,
            ]);

        if (! $res->successful()) {
            Log::error('FatSecret OAuth token request failed', [
                'status' => $res->status(),
                'body' => $res->body(),
            ]);

            throw new \RuntimeException('Unable to obtain FatSecret access token.');
        }

        $token = $res->json('access_token');
        if (! is_string($token) || $token === '') {
            throw new \RuntimeException('Invalid FatSecret token response.');
        }

        $expiresIn = $res->json('expires_in');
        $ttlSeconds = is_numeric($expiresIn)
            ? max(60, min((int) $expiresIn - 300, $maxTtl))
            : max(60, $maxTtl);

        Cache::put('fatsecret.oauth2.access_token', $token, $ttlSeconds);

        return $token;
    }

    /**
     * @param  array<string, mixed>  $json
     * @return list<array<string, mixed>>
     */
    private function normalizeSearchResponse(array $json): array
    {
        $foodsSearch = $json['foods_search'] ?? null;
        if (! is_array($foodsSearch)) {
            return [];
        }

        $results = $foodsSearch['results'] ?? null;
        if (! is_array($results)) {
            return [];
        }

        $food = $results['food'] ?? null;
        if ($food === null) {
            return [];
        }

        $list = isset($food[0]) ? $food : [$food];
        $out = [];

        foreach ($list as $row) {
            if (! is_array($row)) {
                continue;
            }

            $hit = $this->buildFullFoodSearchHitFromApiRow($row);
            if ($hit !== null) {
                $out[] = $hit;
            }
        }

        return $out;
    }

    /**
     * Maps one API `food` object to the documented JSON shape (food_sub_categories, food_images, food_attributes, servings).
     *
     * @param  array<string, mixed>  $row
     * @return array<string, mixed>|null
     */
    private function buildFullFoodSearchHitFromApiRow(array $row): ?array
    {
        $id = isset($row['food_id']) ? (string) $row['food_id'] : '';
        $name = isset($row['food_name']) && is_string($row['food_name']) ? $row['food_name'] : '';
        if ($id === '' || $name === '') {
            return null;
        }

        $type = isset($row['food_type']) && is_string($row['food_type']) ? $row['food_type'] : '';
        $brand = isset($row['brand_name']) && is_string($row['brand_name']) ? $row['brand_name'] : null;
        $foodUrl = isset($row['food_url']) && is_string($row['food_url']) ? $row['food_url'] : null;
        $foodDescription = isset($row['food_description']) && is_string($row['food_description'])
            ? $row['food_description']
            : null;

        $subs = $this->normalizeFoodSubCategories($row);

        return [
            'food_id' => $id,
            'food_name' => $name,
            'food_type' => $type,
            'brand_name' => $brand,
            'food_url' => $foodUrl,
            'food_description' => $foodDescription,
            'food_sub_categories' => [
                'food_sub_category' => $subs,
            ],
            'food_images' => $this->shapeFoodImages($row),
            'food_attributes' => $this->shapeFoodAttributes($row),
            'servings' => $this->shapeServingsForSearch($row),
        ];
    }

    /**
     * @param  array<string, mixed>  $row
     * @return array{food_image: list<array{image_url: string, image_type: string}>}
     */
    private function shapeFoodImages(array $row): array
    {
        $block = $row['food_images'] ?? null;
        if (! is_array($block)) {
            return ['food_image' => []];
        }

        $raw = $block['food_image'] ?? null;
        if ($raw === null) {
            return ['food_image' => []];
        }

        $list = isset($raw[0]) ? $raw : [$raw];
        $out = [];
        foreach ($list as $img) {
            if (! is_array($img)) {
                continue;
            }
            $url = isset($img['image_url']) && is_string($img['image_url']) ? $img['image_url'] : '';
            $type = isset($img['image_type']) ? (string) $img['image_type'] : '';
            if ($url !== '') {
                $out[] = ['image_url' => $url, 'image_type' => $type];
            }
        }

        return ['food_image' => $out];
    }

    /**
     * @param  array<string, mixed>  $row
     * @return array{allergens: array{allergen: list<array{id: string, name: string, value: string}>}, preferences: array{preference: list<array{id: string, name: string, value: string}>}}
     */
    private function shapeFoodAttributes(array $row): array
    {
        $block = $row['food_attributes'] ?? null;
        if (! is_array($block)) {
            return [
                'allergens' => ['allergen' => []],
                'preferences' => ['preference' => []],
            ];
        }

        $allergens = [];
        $allergenWrap = $block['allergens'] ?? null;
        $aBlock = is_array($allergenWrap) ? ($allergenWrap['allergen'] ?? null) : null;
        if ($aBlock === null) {
            $aList = [];
        } elseif (is_array($aBlock) && $aBlock !== [] && array_is_list($aBlock)) {
            $aList = $aBlock;
        } elseif (is_array($aBlock)) {
            $aList = [$aBlock];
        } else {
            $aList = [];
        }
        foreach ($aList as $a) {
            if (! is_array($a)) {
                continue;
            }
            $allergens[] = [
                'id' => isset($a['id']) ? (string) $a['id'] : '',
                'name' => isset($a['name']) && is_string($a['name']) ? $a['name'] : '',
                'value' => isset($a['value']) ? (string) $a['value'] : '',
            ];
        }

        $preferences = [];
        $prefWrap = $block['preferences'] ?? null;
        $pBlock = is_array($prefWrap) ? ($prefWrap['preference'] ?? null) : null;
        if ($pBlock === null) {
            $pList = [];
        } elseif (is_array($pBlock) && $pBlock !== [] && array_is_list($pBlock)) {
            $pList = $pBlock;
        } elseif (is_array($pBlock)) {
            $pList = [$pBlock];
        } else {
            $pList = [];
        }
        foreach ($pList as $p) {
            if (! is_array($p)) {
                continue;
            }
            $preferences[] = [
                'id' => isset($p['id']) ? (string) $p['id'] : '',
                'name' => isset($p['name']) && is_string($p['name']) ? $p['name'] : '',
                'value' => isset($p['value']) ? (string) $p['value'] : '',
            ];
        }

        return [
            'allergens' => ['allergen' => $allergens],
            'preferences' => ['preference' => $preferences],
        ];
    }

    /**
     * @param  array<string, mixed>  $row
     * @return array{serving: list<array<string, mixed>>}
     */
    private function shapeServingsForSearch(array $row): array
    {
        $servings = $row['servings'] ?? null;
        if (! is_array($servings)) {
            return ['serving' => []];
        }

        $raw = $servings['serving'] ?? null;
        if ($raw === null) {
            return ['serving' => []];
        }

        $list = isset($raw[0]) ? $raw : [$raw];
        $list = array_slice($list, 0, 35);

        $out = [];
        foreach ($list as $s) {
            if (! is_array($s)) {
                continue;
            }
            $flat = [];
            foreach ($s as $k => $v) {
                if (is_scalar($v)) {
                    $flat[(string) $k] = $v;
                }
            }
            $out[] = $flat;
        }

        return ['serving' => $out];
    }

    /**
     * @param  array<string, mixed>  $row
     * @return list<string>
     */
    private function normalizeFoodSubCategories(array $row): array
    {
        $block = $row['food_sub_categories'] ?? null;
        if (! is_array($block)) {
            return [];
        }

        $raw = $block['food_sub_category'] ?? null;
        if ($raw === null) {
            return [];
        }

        if (is_string($raw)) {
            return $raw !== '' ? [$raw] : [];
        }

        if (! is_array($raw)) {
            return [];
        }

        $out = [];
        foreach ($raw as $item) {
            if (is_string($item) && $item !== '') {
                $out[] = $item;
            }
        }

        return $out;
    }
}
