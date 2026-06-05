import { useEffect, useState } from 'react';

import fatsecret from '@/routes/admin/fatsecret';

/** One food hit from FatSecret foods.search v5 (matches API JSON shape). */
export type FatSecretFoodSearchHit = {
    food_id: string;
    food_name: string;
    food_type: string;
    brand_name: string | null;
    food_url: string | null;
    /** Present for foods.search v1 (basic scope); summary nutrition line from FatSecret. */
    food_description?: string | null;
    food_sub_categories: {
        food_sub_category: string[];
    };
    food_images: {
        food_image: Array<{ image_url: string; image_type: string }>;
    };
    food_attributes: {
        allergens: { allergen: Array<{ id: string; name: string; value: string }> };
        preferences: { preference: Array<{ id: string; name: string; value: string }> };
    };
    servings: {
        serving: Array<Record<string, string | number>>;
    };
};

type SearchApi = { data?: FatSecretFoodSearchHit[]; message?: string };

const DEBOUNCE_MS = 400;
const MIN_QUERY = 3;

function useDebouncedValue<T>(value: T, delay: number): T {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const t = window.setTimeout(() => setDebounced(value), delay);

        return () => window.clearTimeout(t);
    }, [value, delay]);

    return debounced;
}

/** All food image entries in API order (same as `food_images.food_image`). */
export function getFatSecretImageEntries(hit: FatSecretFoodSearchHit): Array<{ image_url: string; image_type: string }> {
    const imgs = hit.food_images?.food_image;
    if (!Array.isArray(imgs) || imgs.length === 0) {
        return [];
    }

    return imgs.filter(
        (i): i is { image_url: string; image_type: string } =>
            typeof i?.image_url === 'string' && i.image_url !== '',
    );
}

export function getFatSecretImageUrls(hit: FatSecretFoodSearchHit): string[] {
    return getFatSecretImageEntries(hit).map((i) => i.image_url);
}

export function getPrimaryFatSecretImageUrl(hit: FatSecretFoodSearchHit): string | null {
    const imgs = hit.food_images?.food_image;
    if (!Array.isArray(imgs) || imgs.length === 0) {
        return null;
    }

    const preferred =
        imgs.find((i) => i.image_url?.includes('400x400')) ??
        imgs.find((i) => i.image_url?.includes('1024')) ??
        imgs[0];

    return preferred?.image_url && preferred.image_url !== '' ? preferred.image_url : null;
}

export function getFatSecretSubCategoryLabels(hit: FatSecretFoodSearchHit): string[] {
    const raw = hit.food_sub_categories?.food_sub_category;
    return Array.isArray(raw) ? raw.filter((s) => typeof s === 'string' && s.trim() !== '') : [];
}

/**
 * Merge foods.search row with food.get v5 row (prefer richer nested blocks from food.get).
 */
export function mergeSearchHitWithFoodGet(
    fromSearch: FatSecretFoodSearchHit,
    fromFoodGet: FatSecretFoodSearchHit,
): FatSecretFoodSearchHit {
    const imgGet = fromFoodGet.food_images?.food_image?.length ?? 0;
    const subsGet = fromFoodGet.food_sub_categories?.food_sub_category?.length ?? 0;
    const servGet = fromFoodGet.servings?.serving?.length ?? 0;
    const allergenGet = fromFoodGet.food_attributes?.allergens?.allergen?.length ?? 0;
    const prefGet = fromFoodGet.food_attributes?.preferences?.preference?.length ?? 0;

    return {
        ...fromSearch,
        ...fromFoodGet,
        food_id: fromSearch.food_id,
        food_name: fromFoodGet.food_name || fromSearch.food_name,
        food_sub_categories: subsGet > 0 ? fromFoodGet.food_sub_categories : fromSearch.food_sub_categories,
        food_images: imgGet > 0 ? fromFoodGet.food_images : fromSearch.food_images,
        food_attributes:
            allergenGet > 0 || prefGet > 0 ? fromFoodGet.food_attributes : fromSearch.food_attributes,
        servings: servGet > 0 ? fromFoodGet.servings : fromSearch.servings,
    };
}

/**
 * Debounced FatSecret foods.search — full food objects from live API only.
 */
export function useFatSecretNameSearch(productName: string) {
    const debounced = useDebouncedValue(productName, DEBOUNCE_MS);
    const [items, setItems] = useState<FatSecretFoodSearchHit[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const q = debounced.trim();

        if (q.length < MIN_QUERY) {
            setItems([]);
            setError(null);
            setLoading(false);

            return;
        }

        const ac = new AbortController();

        (async () => {
            setLoading(true);
            setError(null);

            try {
                const url = fatsecret.search.url({
                    query: {
                        search_expression: q,
                        page_number: 0,
                        max_results: 20,
                    },
                });
                const res = await fetch(url, {
                    signal: ac.signal,
                    credentials: 'same-origin',
                    headers: { Accept: 'application/json' },
                });

                const json = (await res.json()) as SearchApi;

                if (import.meta.env.DEV) {
                    console.log('[FatSecret foods.search]', {
                        url,
                        status: res.status,
                        response: json,
                    });
                }

                if (!res.ok) {
                    setError(json.message ?? 'Search failed.');
                    setItems([]);

                    return;
                }

                setItems(Array.isArray(json.data) ? json.data : []);
            } catch (e) {
                if (e instanceof DOMException && e.name === 'AbortError') {
                    return;
                }

                setError('Unable to load FatSecret data.');
                setItems([]);
            } finally {
                setLoading(false);
            }
        })();

        return () => ac.abort();
    }, [debounced]);

    const trimmed = productName.trim();
    const debouncedTrimmed = debounced.trim();

    return {
        items,
        loading,
        error,
        minLength: MIN_QUERY,
        showMinLengthHint: trimmed.length > 0 && trimmed.length < MIN_QUERY,
        showNoResults:
            !loading && debouncedTrimmed.length >= MIN_QUERY && !error && items.length === 0,
    };
}
