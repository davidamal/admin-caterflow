import { useEffect, useId, useRef, useState } from 'react';

import InputError from '@/components/input-error';
import { productFieldControlClass, productFieldLabelClass } from '@/components/supplier/product-form-shell';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import categories from '@/routes/admin/categories';

type CategoryRow = { id: number; name: string; slug: string };

type Props = {
    id: string;
    label?: string;
    hint?: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
};

const SEARCH_DEBOUNCE_MS = 300;
const MIN_CHARS = 1;

export function CategorySearchField({
    id,
    label = 'Category',
    hint = 'Search existing categories or type a new name. Names are matched case-insensitively; duplicates are not created.',
    value,
    onChange,
    error,
}: Props) {
    const listId = useId();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState<CategoryRow[]>([]);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const wrapRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const q = value.trim();
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        if (q.length < MIN_CHARS) {
            setSuggestions([]);

            return;
        }

        debounceRef.current = setTimeout(async () => {
            setLoading(true);
            try {
                const url = categories.search.url({ query: { q } });
                const res = await fetch(url, {
                    credentials: 'same-origin',
                    headers: { Accept: 'application/json' },
                });
                const json = (await res.json()) as { data?: CategoryRow[] };
                setSuggestions(Array.isArray(json.data) ? json.data : []);
            } catch {
                setSuggestions([]);
            } finally {
                setLoading(false);
            }
        }, SEARCH_DEBOUNCE_MS);

        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
    }, [value]);

    useEffect(() => {
        const onDoc = (e: MouseEvent) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', onDoc);

        return () => document.removeEventListener('mousedown', onDoc);
    }, []);

    const showList = open && value.trim().length >= MIN_CHARS && (suggestions.length > 0 || loading);

    return (
        <div className="space-y-1.5 w-full">
            <Label htmlFor={id} className={productFieldLabelClass}>
                {label}
            </Label>
            {hint ? <p className="text-[11px] text-gray-500">{hint}</p> : null}
            <div ref={wrapRef} className="relative">
                <Input
                    id={id}
                    name="category_name"
                    value={value}
                    onChange={(e) => {
                        onChange(e.target.value);
                        setOpen(true);
                    }}
                    onFocus={() => setOpen(true)}
                    autoComplete="off"
                    role="combobox"
                    aria-expanded={showList}
                    aria-controls={listId}
                    className={cn(productFieldControlClass, 'pr-2')}
                    placeholder="Type to search or add a category…"
                />
                {showList ? (
                    <ul
                        id={listId}
                        role="listbox"
                        className="absolute left-0 right-0 top-full z-50 mt-1 max-h-48 overflow-y-auto rounded-md border border-gray-200 bg-white py-1 shadow-md"
                    >
                        {loading ? (
                            <li className="px-3 py-2 text-xs text-gray-500">Searching…</li>
                        ) : (
                            suggestions.map((row) => (
                                <li key={row.id} role="option">
                                    <button
                                        type="button"
                                        className="w-full px-3 py-1.5 text-left text-xs text-gray-900 hover:bg-gray-50"
                                        onMouseDown={(e) => e.preventDefault()}
                                        onClick={() => {
                                            onChange(row.name);
                                            setOpen(false);
                                        }}
                                    >
                                        {row.name}
                                    </button>
                                </li>
                            ))
                        )}
                    </ul>
                ) : null}
            </div>
            <InputError message={error} className="text-xs text-red-600" />
        </div>
    );
}
