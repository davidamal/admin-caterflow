import { Loader2, Package } from 'lucide-react';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { productFieldControlClass, productFieldLabelClass } from '@/components/supplier/product-form-shell';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    type FatSecretFoodSearchHit,
    mergeSearchHitWithFoodGet,
    useFatSecretNameSearch,
} from '@/hooks/use-fatsecret-name-search';
import fatsecret from '@/routes/admin/fatsecret';
import { cn } from '@/lib/utils';

type Props = {
    id: string;
    initialValue: string;
    nameError?: string;
    hint?: ReactNode;
    /** Called when the user confirms a food from the list (sets name + passes full API hit). */
    onFatSecretPick?: (hit: FatSecretFoodSearchHit) => void;
};

function FatSecretHitDetailBody({ hit }: { hit: FatSecretFoodSearchHit }) {
    const imgs = hit.food_images?.food_image ?? [];
    const allergens = hit.food_attributes?.allergens?.allergen ?? [];
    const prefs = hit.food_attributes?.preferences?.preference ?? [];
    const servings = hit.servings?.serving ?? [];

    return (
        <div className="space-y-3 border-t border-gray-100 pt-2 text-[11px] text-gray-800">
            {hit.food_url ? (
                <p className="break-all text-gray-600">
                    <span className="font-medium text-gray-700">food_url: </span>
                    {hit.food_url}
                </p>
            ) : null}

            {hit.food_description ? (
                <p className="text-gray-700">
                    <span className="font-medium text-gray-700">food_description: </span>
                    {hit.food_description}
                </p>
            ) : null}

            {imgs.length > 0 ? (
                <div>
                    <p className="mb-1 font-medium text-gray-700">food_images</p>
                    <div className="flex flex-wrap gap-1">
                        {imgs.map((im, i) => (
                            <img
                                key={`${im.image_url}-${i}`}
                                src={im.image_url}
                                alt=""
                                className="h-14 w-14 rounded border border-gray-200 object-cover"
                            />
                        ))}
                    </div>
                </div>
            ) : null}

            {allergens.length > 0 ? (
                <div>
                    <p className="mb-1 font-medium text-gray-700">food_attributes.allergens</p>
                    <div className="max-h-28 overflow-auto rounded border border-gray-100">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/80">
                                    <th className="px-1.5 py-0.5 font-medium">id</th>
                                    <th className="px-1.5 py-0.5 font-medium">name</th>
                                    <th className="px-1.5 py-0.5 font-medium">value</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allergens.map((a) => (
                                    <tr key={a.id} className="border-b border-gray-50">
                                        <td className="px-1.5 py-0.5">{a.id}</td>
                                        <td className="px-1.5 py-0.5">{a.name}</td>
                                        <td className="px-1.5 py-0.5">{a.value}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : null}

            {prefs.length > 0 ? (
                <div>
                    <p className="mb-1 font-medium text-gray-700">food_attributes.preferences</p>
                    <div className="max-h-20 overflow-auto rounded border border-gray-100">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/80">
                                    <th className="px-1.5 py-0.5 font-medium">id</th>
                                    <th className="px-1.5 py-0.5 font-medium">name</th>
                                    <th className="px-1.5 py-0.5 font-medium">value</th>
                                </tr>
                            </thead>
                            <tbody>
                                {prefs.map((p) => (
                                    <tr key={p.id} className="border-b border-gray-50">
                                        <td className="px-1.5 py-0.5">{p.id}</td>
                                        <td className="px-1.5 py-0.5">{p.name}</td>
                                        <td className="px-1.5 py-0.5">{p.value}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : null}

            {servings.length > 0 ? (
                <div>
                    <p className="mb-1 font-medium text-gray-700">servings.serving (first {servings.length})</p>
                    <div className="max-h-48 overflow-auto rounded border border-gray-100">
                        <table className="w-full min-w-[28rem] border-collapse text-left">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/80">
                                    <th className="sticky left-0 bg-gray-50/90 px-1 py-0.5 font-medium">#</th>
                                    {Object.keys(servings[0] ?? {})
                                        .slice(0, 12)
                                        .map((k) => (
                                            <th key={k} className="whitespace-nowrap px-1 py-0.5 font-medium">
                                                {k}
                                            </th>
                                        ))}
                                </tr>
                            </thead>
                            <tbody>
                                {servings.map((s, i) => (
                                    <tr key={i} className="border-b border-gray-50">
                                        <td className="sticky left-0 bg-white px-1 py-0.5">{i + 1}</td>
                                        {Object.keys(servings[0] ?? {})
                                            .slice(0, 12)
                                            .map((k) => (
                                                <td key={k} className="whitespace-nowrap px-1 py-0.5">
                                                    {String(s[k] ?? '—')}
                                                </td>
                                            ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : null}
        </div>
    );
}

/**
 * Product name + live FatSecret foods.search v5: full food payload shown per result (API JSON shape).
 */
export function ProductNameFatSecretField({ id, initialValue, nameError, hint, onFatSecretPick }: Props) {
    const listboxId = useId();
    const [productName, setProductName] = useState(initialValue);
    const pickedLabelRef = useRef<string | null>(null);
    const [panelOpen, setPanelOpen] = useState(false);
    const [highlightIndex, setHighlightIndex] = useState(-1);
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
    const [enrichingFood, setEnrichingFood] = useState(false);

    const fs = useFatSecretNameSearch(productName);

    const showPanel =
        panelOpen &&
        (fs.loading || fs.items.length > 0 || fs.showNoResults || !!fs.error || fs.showMinLengthHint);

    useEffect(() => {
        setHighlightIndex(-1);
        setExpandedIndex(null);
    }, [fs.items]);

    const applySuggestion = async (hit: FatSecretFoodSearchHit) => {
        pickedLabelRef.current = hit.food_name;
        setProductName(hit.food_name);
        setPanelOpen(false);
        setEnrichingFood(true);

        let toPass = hit;

        try {
            const detailUrl = fatsecret.food.url({ query: { food_id: hit.food_id } });
            const res = await fetch(detailUrl, {
                credentials: 'same-origin',
                headers: { Accept: 'application/json' },
            });
            const json = (await res.json()) as { data?: FatSecretFoodSearchHit; message?: string };

            if (import.meta.env.DEV) {
                console.log('[FatSecret food.get]', {
                    url: detailUrl,
                    status: res.status,
                    response: json,
                });
            }

            if (res.ok && json.data && typeof json.data === 'object') {
                toPass = mergeSearchHitWithFoodGet(hit, json.data);
            }
        } catch {
            /* keep search hit */
        } finally {
            setEnrichingFood(false);
        }

        onFatSecretPick?.(toPass);
    };

    return (
        <div className="space-y-1.5">
            <Label htmlFor={id} className={productFieldLabelClass}>
                Product name <span className="text-red-500">*</span>
            </Label>
            {hint ? <div className="text-[11px] leading-relaxed text-gray-500">{hint}</div> : null}

            <div className="relative">
                <Input
                    id={id}
                    name="name"
                    required
                    value={productName}
                    onChange={(e) => {
                        const v = e.target.value;
                        setProductName(v);
                        if (pickedLabelRef.current !== null && v !== pickedLabelRef.current) {
                            pickedLabelRef.current = null;
                        }
                        setPanelOpen(true);
                    }}
                    onFocus={() => setPanelOpen(true)}
                    onBlur={() => {
                        window.setTimeout(() => setPanelOpen(false), 150);
                    }}
                    onKeyDown={(e) => {
                        if (!fs.items.length) {
                            return;
                        }

                        if (e.key === 'ArrowDown') {
                            e.preventDefault();
                            setPanelOpen(true);
                            setHighlightIndex((i) => Math.min(i + 1, fs.items.length - 1));
                        } else if (e.key === 'ArrowUp') {
                            e.preventDefault();
                            setHighlightIndex((i) => Math.max(i - 1, 0));
                        } else if (e.key === 'Enter' && highlightIndex >= 0 && fs.items[highlightIndex]) {
                            e.preventDefault();
                            applySuggestion(fs.items[highlightIndex]);
                        } else if (e.key === 'Escape') {
                            setPanelOpen(false);
                        }
                    }}
                    role="combobox"
                    aria-expanded={showPanel}
                    aria-controls={listboxId}
                    aria-autocomplete="list"
                    className={`${productFieldControlClass} pr-8`}
                    placeholder="Start typing to search FatSecret…"
                    autoComplete="off"
                />
                <Package className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />

                {showPanel ? (
                    <div
                        id={listboxId}
                        role="listbox"
                        className="absolute left-0 right-0 top-full z-50 mt-1 max-h-[min(32rem,85vh)] overflow-y-auto rounded-md border border-gray-200 bg-white shadow-md"
                    >
                        {fs.loading ? (
                            <div className="flex items-center gap-2 px-3 py-2 text-xs text-gray-600">
                                <Loader2 className="size-4 animate-spin text-caternet-red" />
                                Searching FatSecret…
                            </div>
                        ) : null}

                        {!fs.loading && fs.showMinLengthHint ? (
                            <div className="px-3 py-2 text-xs text-gray-500">
                                Type at least {fs.minLength} characters to search.
                            </div>
                        ) : null}

                        {!fs.loading && fs.error ? (
                            <div className="px-3 py-2 text-xs text-red-600">{fs.error}</div>
                        ) : null}

                        {!fs.loading && fs.showNoResults ? (
                            <div className="px-3 py-2 text-xs text-gray-500">No results found.</div>
                        ) : null}

                        {!fs.loading &&
                            fs.items.map((item, idx) => {
                                const active = idx === highlightIndex;
                                const typeLabel = item.food_type || '—';
                                const subs = item.food_sub_categories?.food_sub_category ?? [];
                                const thumb = item.food_images?.food_image?.[0]?.image_url;

                                return (
                                    <div
                                        key={`${item.food_id}-${idx}`}
                                        role="option"
                                        aria-selected={active}
                                        className={cn(
                                            'border-b border-gray-100 px-2 py-2 text-xs last:border-b-0',
                                            active ? 'bg-gray-50' : '',
                                        )}
                                        onMouseEnter={() => setHighlightIndex(idx)}
                                    >
                                        <div className="flex gap-2">
                                            {thumb ? (
                                                <img
                                                    src={thumb}
                                                    alt=""
                                                    className="mt-0.5 size-12 shrink-0 rounded border border-gray-200 object-cover"
                                                />
                                            ) : (
                                                <div className="mt-0.5 size-12 shrink-0 rounded border border-dashed border-gray-200 bg-gray-50" />
                                            )}
                                            <div className="min-w-0 flex-1 space-y-1">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span className="font-semibold text-gray-900">
                                                        {item.food_name}
                                                    </span>
                                                    <Badge
                                                        variant="outline"
                                                        className="h-5 px-1.5 text-[10px] font-normal"
                                                    >
                                                        {typeLabel}
                                                    </Badge>
                                                </div>
                                                {item.brand_name ? (
                                                    <p className="text-[11px] text-gray-700">
                                                        <span className="font-medium text-gray-600">brand_name: </span>
                                                        {item.brand_name}
                                                    </p>
                                                ) : null}
                                                {item.food_description ? (
                                                    <p className="text-[11px] text-gray-700">
                                                        <span className="font-medium text-gray-600">food_description: </span>
                                                        {item.food_description}
                                                    </p>
                                                ) : null}
                                                {subs.length > 0 ? (
                                                    <p className="text-[11px] text-gray-600">
                                                        <span className="font-medium">food_sub_categories: </span>
                                                        {subs.join(', ')}
                                                    </p>
                                                ) : null}
                                                <div className="flex flex-wrap gap-1 pt-1">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        className="h-7 rounded-sm bg-caternet-red px-2 text-[11px] text-white hover:bg-[#a00c26]"
                                                        onMouseDown={(e) => e.preventDefault()}
                                                        onClick={() => applySuggestion(item)}
                                                    >
                                                        Use this food
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-7 rounded-sm px-2 text-[11px]"
                                                        onMouseDown={(e) => e.preventDefault()}
                                                        onClick={() =>
                                                            setExpandedIndex(expandedIndex === idx ? null : idx)
                                                        }
                                                    >
                                                        {expandedIndex === idx ? 'Hide full JSON fields' : 'Show all API fields'}
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                        {expandedIndex === idx ? (
                                            <div className="mt-2 pl-1">
                                                <FatSecretHitDetailBody hit={item} />
                                            </div>
                                        ) : null}
                                    </div>
                                );
                            })}
                    </div>
                ) : null}
            </div>

            {enrichingFood ? (
                <p className="flex items-center gap-2 text-[11px] text-gray-600">
                    <Loader2 className="size-3.5 shrink-0 animate-spin text-caternet-red" />
                    Loading full food details (images, sub-categories) from FatSecret…
                </p>
            ) : null}

            <InputError message={nameError} className="text-xs text-red-600" />
        </div>
    );
}

export type { FatSecretFoodSearchHit };
