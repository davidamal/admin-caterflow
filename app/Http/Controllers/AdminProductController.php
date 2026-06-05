<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Admin;
use App\Models\Category;
use App\Models\Organisation;
use App\Models\Product;
use App\Models\Supplier;
use App\Services\PriceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

class AdminProductController extends Controller
{
    private PriceService $priceService;

    public function __construct(PriceService $priceService)
    {
        $this->priceService = $priceService;
    }

    public function index(Request $request): Response
    {
        /** @var Admin $user */
        $user = Auth::guard('admins')->user();

        $perPage = (int) $request->query('per_page', 50);
        $allowed = [10, 20, 50, 100];
        if (!in_array($perPage, $allowed, true)) {
            $perPage = 50;
        }

        $paginator = $this->filteredProductQuery($request)
            ->paginate($perPage)
            ->withQueryString();

        $supplierIds = $this->validatedSupplierIds($request);

        return Inertia::render('admin/products/index', [
            'products' => $this->formatProductRows($paginator, $user),
            'meta' => $this->paginationMeta($paginator),
            'filters' => [
                'q' => $request->string('q')->toString(),
                'supplier_ids' => $supplierIds,
            ],
            'suppliers' => $this->suppliersForFilter(),
            'units' => $user->isOrgAdmin() ? [
                ['id' => $user->organisation_id, 'name' => $user->organisation->name ?? 'Your Organisation'],
            ] : [],
        ]);
    }

    private function filteredProductQuery(Request $request)
    {
        $query = Product::with(['supplier', 'nutritionalInfo', 'allergens'])->orderBy('id');

        /** @var Admin $user */
        $user = Auth::guard('admins')->user();
        if ($user->isOrgAdmin()) {
            $org = Organisation::find($user->organisation_id);
            if ($org) {
                $orgIds = [$org->id];
                if ($org->parent_id) {
                    $orgIds[] = $org->parent_id;
                }

                $query->whereHas('contractProducts', function ($cpQ) use ($orgIds) {
                    $cpQ->where('is_approved', true)
                        ->whereHas('contract', function ($cQ) use ($orgIds) {
                            $cQ->where('status', true)
                                ->whereHas('connection', function ($connQ) use ($orgIds) {
                                    $connQ->where('status', true)
                                        ->whereIn('organisation_id', $orgIds);
                                });
                        });
                })->where(function ($q) use ($org, $orgIds) {
                    $q->whereDoesntHave('supplier.businessConnections', function ($connQ) use ($orgIds) {
                        $connQ->where('status', true)
                            ->whereIn('organisation_id', $orgIds)
                            ->whereHas('abls', fn ($ablQ) => $ablQ->where('is_active', true));
                    })->orWhereHas('abls', function ($ablQ) use ($org) {
                        $ablQ->where('is_active', true)
                            ->whereHas('assignments', function ($asQ) use ($org) {
                                $asQ->where('organisation_id', $org->id);
                            });
                    });
                });
            }
        }

        $this->applyFilters($request, $query);

        return $query;
    }

    private function applyFilters(Request $request, Builder $query): void
    {
        $q = trim($request->string('q')->toString());
        if ($q !== '') {
            $escaped = addcslashes($q, '%_\\');
            $like = '%' . $escaped . '%';
            $query->where(function (Builder $w) use ($like) {
                $w->where('global_product_name', 'like', $like)
                    ->orWhere('product_code', 'like', $like)
                    ->orWhere('supplier_category', 'like', $like)
                    ->orWhereHas('supplier', function ($q) use ($like) {
                        $q->where('name', 'like', $like)
                            ->orWhere('company_name', 'like', $like);
                    });
            });
        }

        $supplierIds = $this->validatedSupplierIds($request);
        if ($supplierIds !== []) {
            $query->whereIn('supplier_id', $supplierIds);
        }
    }

    private function validatedSupplierIds(Request $request): array
    {
        $raw = $request->query('supplier_ids');
        if (!is_array($raw)) {
            return [];
        }

        $ids = array_values(array_unique(array_filter(array_map('intval', $raw))));
        if ($ids === []) {
            return [];
        }

        return Supplier::query()
            ->whereIn('id', $ids)
            ->orderBy('id')
            ->pluck('id')
            ->map(fn($id) => (int) $id)
            ->all();
    }

    private function formatProductRows(LengthAwarePaginator $paginator, Admin $user): array
    {
        $org = $user->isOrgAdmin() ? Organisation::find($user->organisation_id) : null;

        return $paginator->getCollection()
            ->map(function (Product $product) use ($org) {
                $price = $product->price ?? '0.00';
                $vatRate = $product->vat_rate ?? 0;

                if ($org) {
                    $resolved = $this->priceService->resolvePrice($org, $product);
                    if ($resolved) {
                        $price = $resolved['price'];
                        $vatRate = $resolved['vat_rate'];
                    }
                }

                return [
                    'id' => $product->id,
                    'image' => null,
                    'supplier' => $product->supplier->name ?? '',
                    'category_name' => $product->supplier_category ?? '',
                    'sku' => $product->product_code ?? '',
                    'name' => $product->global_product_name ?? 'Unknown',
                    'delivery_temperature' => $product->delivery_temperature ?? '',
                    'nutritional_info' => $product->nutritionalInfo ? $product->nutritionalInfo->toArray() : null,
                    'allergens' => $product->allergens ? $product->allergens->toArray() : null,
                    'pack_size' => $product->pack_size ?? '',
                    'price' => number_format((float) $price, 2, '.', ''),
                    'vat_rate' => $vatRate,
                ];
            })
            ->values()
            ->all();
    }

    private function paginationMeta(LengthAwarePaginator $paginator): array
    {
        return [
            'current_page' => $paginator->currentPage(),
            'last_page' => max(1, $paginator->lastPage()),
            'total' => $paginator->total(),
            'per_page' => $paginator->perPage(),
        ];
    }

    private function suppliersForFilter(): array
    {
        $query = Supplier::query()
            ->orderByRaw('COALESCE(company_name, name)')
            ->orderBy('name');

        /** @var Admin $user */
        $user = Auth::guard('admins')->user();
        if ($user->isOrgAdmin()) {
            $query->whereIn('id', function ($q) use ($user) {
                $q->select('supplier_id')
                    ->from('supplier_business_connections')
                    ->where('organisation_id', $user->organisation_id);
            });
        }

        return $query->get(['id', 'name', 'company_name'])
            ->map(fn (Supplier $s) => [
                'id' => $s->id,
                'label' => $s->company_name ?: $s->name,
            ])
            ->values()
            ->all();
    }

    public function create(): Response
    {
        return Inertia::render('admin/products/create', [
            'suppliers' => $this->suppliersForSelect(),
        ]);
    }

    /**
     * @return list<array{id: int, label: string}>
     */
    private function suppliersForSelect(): array
    {
        $query = Supplier::query()
            ->orderByRaw('COALESCE(company_name, name)')
            ->orderBy('name');

        /** @var Admin $user */
        $user = Auth::guard('admins')->user();
        if ($user->isOrgAdmin()) {
            $query->whereIn('id', function ($q) use ($user) {
                $q->select('supplier_id')
                    ->from('supplier_business_connections')
                    ->where('organisation_id', $user->organisation_id);
            });
        }

        return $query->get(['id', 'name', 'company_name'])
            ->map(fn (Supplier $s) => [
                'id' => $s->id,
                'label' => $s->company_name ?: $s->name,
            ])
            ->values()
            ->all();
    }

    /**
     * Autocomplete for category name (existing rows only).
     */
    public function searchCategories(Request $request): JsonResponse
    {
        $q = $request->string('q')->trim()->toString();
        if ($q === '') {
            return response()->json(['data' => []]);
        }

        $like = '%' . addcslashes($q, '%_\\') . '%';

        $rows = Category::query()
            ->where('name', 'like', $like)
            ->orderBy('name')
            ->limit(30)
            ->get(['id', 'name', 'slug']);

        return response()->json(['data' => $rows]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'supplier_id' => ['required', 'integer', 'exists:suppliers,id'],
            'name' => ['required', 'string', 'max:255'],
            'sku' => ['nullable', 'string', 'max:255'],
            'price' => ['required', 'numeric', 'min:0'],
            'cost_price' => ['nullable', 'numeric', 'min:0'],
            'stock_quantity' => ['required', 'integer', 'min:0'],
            'category_name' => ['nullable', 'string', 'max:255'],
            'fatsecret_food_id' => ['nullable', 'string', 'max:32'],
            'fatsecret_main_image_url' => ['nullable', 'string', 'max:2048'],
            'fatsecret_image_urls' => ['nullable', 'string'],
            'image_import_url' => ['nullable', 'string', 'max:2048'],
            'description' => ['nullable', 'string'],
            'image' => ['nullable', 'image', 'max:5120'],
            'gallery' => ['nullable', 'array', 'max:20'],
            'gallery.*' => ['image', 'max:5120'],
            'status' => ['required', 'in:0,1'],
        ]);

        $supplier = Supplier::query()->findOrFail((int) $validated['supplier_id']);

        $slug = $this->makeUniqueSlug(Str::slug($validated['name']), $supplier->id);

        $fatsecretMainUrl = $this->nullableUrlString($validated['fatsecret_main_image_url'] ?? null);
        $fatsecretImageUrls = $this->parseFatsecretImageUrlsJson($request->input('fatsecret_image_urls'));

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('products', 'public');
        } elseif ($request->filled('image_import_url')) {
            $imagePath = $this->importProductImageFromUrl($request->string('image_import_url')->toString());
        }

        $galleryPaths = [];
        if ($request->hasFile('gallery')) {
            foreach ($request->file('gallery') as $file) {
                if ($file && $file->isValid()) {
                    $galleryPaths[] = $file->store('products/gallery', 'public');
                }
            }
        }

        $category = $this->resolveCategoryFromInput($validated['category_name'] ?? null);

        $priceAmount = (string) $validated['price'];

        DB::transaction(function () use ($supplier, $validated, $slug, $imagePath, $galleryPaths, $category, $priceAmount, $fatsecretMainUrl, $fatsecretImageUrls) {
            Product::query()->create([
                'supplier_id' => $supplier->id,
                'name' => $validated['name'],
                'slug' => $slug,
                'product_name' => $validated['name'],
                'sku' => $validated['sku'] ?? null,
                'code' => $validated['sku'] ?? null,
                'description' => $validated['description'] ?? null,
                'price_amount' => $priceAmount,
                'price' => number_format((float) $priceAmount, 2, '.', ''),
                'cost_price' => isset($validated['cost_price']) ? (string) $validated['cost_price'] : null,
                'stock_quantity' => $validated['stock_quantity'],
                'category_id' => $category?->id,
                'category' => $category?->name,
                'fatsecret_food_id' => $validated['fatsecret_food_id'] ?? null,
                'fatsecret_main_image_url' => $fatsecretMainUrl,
                'fatsecret_image_urls' => $fatsecretImageUrls,
                'image' => $imagePath,
                'gallery' => $galleryPaths !== [] ? $galleryPaths : null,
                'status' => (bool) (int) $validated['status'],
                'supplier_label' => $supplier->company_name ?? $supplier->name,
            ]);
        });

        return redirect()->route('admin.products.index')->with('success', 'Product created.');
    }

    public function edit(Product $product): Response
    {
        return Inertia::render('admin/products/edit', [
            'product' => $this->productFormPayload($product),
            'suppliers' => $this->suppliersForSelect(),
        ]);
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'supplier_id' => ['required', 'integer', 'exists:suppliers,id'],
            'name' => ['required', 'string', 'max:255'],
            'sku' => ['nullable', 'string', 'max:255'],
            'price' => ['required', 'numeric', 'min:0'],
            'cost_price' => ['nullable', 'numeric', 'min:0'],
            'stock_quantity' => ['required', 'integer', 'min:0'],
            'category_name' => ['nullable', 'string', 'max:255'],
            'fatsecret_food_id' => ['nullable', 'string', 'max:32'],
            'fatsecret_main_image_url' => ['nullable', 'string', 'max:2048'],
            'fatsecret_image_urls' => ['nullable', 'string'],
            'image_import_url' => ['nullable', 'string', 'max:2048'],
            'description' => ['nullable', 'string'],
            'image' => ['nullable', 'image', 'max:5120'],
            'gallery' => ['nullable', 'array', 'max:20'],
            'gallery.*' => ['image', 'max:5120'],
            'remove_gallery' => ['nullable', 'array'],
            'remove_gallery.*' => ['string', 'max:500'],
            'status' => ['required', 'in:0,1'],
        ]);

        $supplierId = (int) $validated['supplier_id'];
        $supplierRow = Supplier::query()->findOrFail($supplierId);

        $slug = $this->makeUniqueSlug(Str::slug($validated['name']), $supplierId, $product->id);

        $fatsecretMainUrl = $this->nullableUrlString($validated['fatsecret_main_image_url'] ?? null);
        $fatsecretImageUrls = $this->parseFatsecretImageUrlsJson($request->input('fatsecret_image_urls'));

        $imagePath = $product->image;
        if ($request->hasFile('image')) {
            $this->deletePublicFile($product->image);
            $imagePath = $request->file('image')->store('products', 'public');
        } elseif ($request->filled('image_import_url')) {
            $this->deletePublicFile($product->image);
            $imagePath = $this->importProductImageFromUrl($request->string('image_import_url')->toString());
        }

        $gallery = is_array($product->gallery) ? $product->gallery : [];
        $remove = collect($validated['remove_gallery'] ?? [])->filter()->all();
        foreach ($remove as $path) {
            if (in_array($path, $gallery, true)) {
                $this->deletePublicFile($path);
                $gallery = array_values(array_diff($gallery, [$path]));
            }
        }

        if ($request->hasFile('gallery')) {
            foreach ($request->file('gallery') as $file) {
                if ($file && $file->isValid()) {
                    $gallery[] = $file->store('products/gallery', 'public');
                }
            }
        }

        $category = $this->resolveCategoryFromInput($validated['category_name'] ?? null);

        $priceAmount = (string) $validated['price'];

        $product->fill([
            'supplier_id' => $supplierId,
            'name' => $validated['name'],
            'slug' => $slug,
            'product_name' => $validated['name'],
            'sku' => $validated['sku'] ?? null,
            'code' => $validated['sku'] ?? null,
            'description' => $validated['description'] ?? null,
            'price_amount' => $priceAmount,
            'price' => number_format((float) $priceAmount, 2, '.', ''),
            'cost_price' => isset($validated['cost_price']) ? (string) $validated['cost_price'] : null,
            'stock_quantity' => $validated['stock_quantity'],
            'category_id' => $category?->id,
            'category' => $category?->name,
            'fatsecret_food_id' => $validated['fatsecret_food_id'] ?? null,
            'fatsecret_main_image_url' => $fatsecretMainUrl,
            'fatsecret_image_urls' => $fatsecretImageUrls,
            'image' => $imagePath,
            'gallery' => $gallery !== [] ? $gallery : null,
            'status' => (bool) (int) $validated['status'],
            'supplier_label' => $supplierRow->company_name ?? $supplierRow->name,
        ]);

        $product->save();

        return redirect()->route('admin.products.index')->with('success', 'Product updated.');
    }

    public function destroy(Product $product): RedirectResponse
    {
        $this->deletePublicFile($product->image);
        if (is_array($product->gallery)) {
            foreach ($product->gallery as $path) {
                $this->deletePublicFile($path);
            }
        }

        $product->delete();

        return redirect()->route('admin.products.index')->with('success', 'Product deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function productListRow(Product $p): array
    {
        $price = $p->price_amount ?? $p->price;

        return [
            'id' => $p->id,
            'image' => $p->imageUrl(),
            'name' => $p->displayName(),
            'sku' => $p->sku ?? $p->code ?? '',
            'price' => $price !== null && $price !== '' ? (is_numeric($price) ? number_format((float) $price, 2) : (string) $price) : '',
            'stock' => (int) $p->stock_quantity,
            'status' => (bool) $p->status,
            'category_name' => $p->productCategory?->name ?? ($p->category ?? ''),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function productFormPayload(Product $p): array
    {
        $gallery = [];
        if (is_array($p->gallery)) {
            foreach ($p->gallery as $path) {
                $gallery[] = [
                    'path' => $path,
                    'url' => asset('storage/' . $path),
                ];
            }
        }

        $fatsecretUrls = is_array($p->fatsecret_image_urls) ? array_values(array_filter($p->fatsecret_image_urls, fn($u) => is_string($u) && $u !== '')) : [];

        $p->loadMissing('productCategory');

        return [
            'id' => $p->id,
            'supplier_id' => $p->supplier_id,
            'name' => $p->name ?? $p->product_name,
            'sku' => $p->sku ?? $p->code,
            'price' => $p->price_amount !== null ? (string) $p->price_amount : ($p->price ?? ''),
            'cost_price' => $p->cost_price !== null ? (string) $p->cost_price : '',
            'stock_quantity' => (int) $p->stock_quantity,
            'category_name' => $p->productCategory?->name ?? ($p->category ?? ''),
            'fatsecret_food_id' => $p->fatsecret_food_id,
            'fatsecret_main_image_url' => $p->fatsecret_main_image_url,
            'fatsecret_image_urls' => $fatsecretUrls,
            'description' => $p->description ?? '',
            'image_url' => $p->imageUrl(),
            'gallery' => $gallery,
            'status' => (bool) $p->status,
        ];
    }

    /**
     * Find existing category by case-insensitive name, or create a new row (unique slug).
     */
    private function resolveCategoryFromInput(?string $name): ?Category
    {
        $name = trim((string) $name);
        if ($name === '') {
            return null;
        }

        $lower = mb_strtolower($name);

        $existing = Category::query()
            ->whereRaw('LOWER(name) = ?', [$lower])
            ->first();

        if ($existing !== null) {
            return $existing;
        }

        return Category::query()->create([
            'name' => $name,
            'slug' => $this->makeUniqueCategorySlug(Str::slug($name)),
        ]);
    }

    private function makeUniqueCategorySlug(string $base): string
    {
        $base = $base !== '' ? $base : 'category';
        $slug = $base;
        $n = 0;

        do {
            $exists = Category::query()->where('slug', $slug)->exists();
            if (!$exists) {
                return $slug;
            }
            $n++;
            $slug = $base . '-' . $n;
        } while ($n < 1000);

        return $base . '-' . Str::random(8);
    }

    /**
     * @return list<string>|null
     */
    private function parseFatsecretImageUrlsJson(mixed $raw): ?array
    {
        if ($raw === null || $raw === '') {
            return null;
        }

        if (is_array($raw)) {
            return $this->filterUrlList($raw);
        }

        if (!is_string($raw)) {
            return null;
        }

        $decoded = json_decode($raw, true);

        return is_array($decoded) ? $this->filterUrlList($decoded) : null;
    }

    /**
     * @param  array<mixed>  $urls
     * @return list<string>|null
     */
    private function filterUrlList(array $urls): ?array
    {
        $out = [];
        foreach ($urls as $u) {
            if (is_string($u) && filter_var($u, FILTER_VALIDATE_URL)) {
                $out[] = $u;
            }
        }

        return $out !== [] ? array_values($out) : null;
    }

    private function nullableUrlString(?string $url): ?string
    {
        if ($url === null || $url === '') {
            return null;
        }

        return filter_var($url, FILTER_VALIDATE_URL) !== false ? $url : null;
    }

    private function makeUniqueSlug(string $base, int $supplierId, ?int $ignoreProductId = null): string
    {
        $base = $base !== '' ? $base : 'product';
        $slug = $base;
        $n = 0;

        do {
            $query = Product::query()
                ->where('supplier_id', $supplierId)
                ->where('slug', $slug);
            if ($ignoreProductId !== null) {
                $query->where('id', '!=', $ignoreProductId);
            }
            $exists = $query->exists();
            if (!$exists) {
                return $slug;
            }
            $n++;
            $slug = $base . '-' . $n;
        } while ($n < 1000);

        return $base . '-' . Str::random(8);
    }

    private function deletePublicFile(?string $path): void
    {
        if (!$path) {
            return;
        }
        Storage::disk('public')->delete($path);
    }

    private function importProductImageFromUrl(string $url): ?string
    {
        $host = parse_url($url, PHP_URL_HOST);
        if (!is_string($host) || !$this->isAllowedFatSecretImageHost(strtolower($host))) {
            return null;
        }

        $response = Http::timeout(45)
            ->withHeaders(['User-Agent' => 'AdminPortal/1.0'])
            ->get($url);

        if (!$response->successful()) {
            return null;
        }

        $body = $response->body();
        if (strlen($body) > 5 * 1024 * 1024) {
            return null;
        }

        $ct = strtolower((string) $response->header('Content-Type'));
        $ext = str_contains($ct, 'png') ? 'png' : (str_contains($ct, 'webp') ? 'webp' : 'jpg');
        $path = 'products/' . (string) Str::uuid() . '.' . $ext;
        Storage::disk('public')->put($path, $body);

        return $path;
    }

    private function isAllowedFatSecretImageHost(string $host): bool
    {
        return str_ends_with($host, 'foodimagedb.com')
            || str_ends_with($host, 'fatsecret.com');
    }
}
