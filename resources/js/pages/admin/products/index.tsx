import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Head, Link, router } from '@inertiajs/react';
import { Camera, ChevronLeft, ChevronRight, Download, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BreadcrumbItem } from '@/types';

const NutritionIcon = () => (
    <svg width="18" height="18" viewBox="0 0 100 100" className="opacity-90 hover:opacity-100 transition-opacity">
        <circle cx="50" cy="50" r="45" fill="#facc15" />
        <path d="M50 50 L50 5 A45 45 0 0 1 95 50 Z" fill="#ef4444" />
        <path d="M50 50 L95 50 A45 45 0 0 1 75 88 Z" fill="#f97316" />
        <path d="M50 50 L75 88 A45 45 0 0 1 15 85 Z" fill="#22c55e" />
        <path d="M50 50 L15 85 A45 45 0 0 1 5 50 Z" fill="#84cc16" />
        <circle cx="50" cy="50" r="15" fill="white" />
    </svg>
);

const ALLERGEN_KEYS = [
    'celery', 'crustaceans', 'eggs', 'fish', 'lupin', 'milk', 'molluscs', 'mustard',
    'peanuts', 'sesame_seeds', 'soybeans', 'sulphur_dioxide_and_sulphites',
    'cereals_containing_gluten', 'nuts', 'wheat', 'oats', 'rye', 'barley',
    'almonds', 'brazil_nuts', 'cashews', 'hazelnuts', 'macadamia', 'pecans', 'pistachios', 'walnuts'
];

function formatAllergenName(key: string) {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

const PRODUCTS_PATH = '/admin/products';
const PRODUCTS_EXPORT_PATH = '/admin/products/export';

type ProductRow = {
    id: number;
    image: string | null;
    supplier: string;
    category_name: string;
    sku: string;
    name: string;
    delivery_temperature: string;
    nutritional_info: Record<string, any> | null;
    allergens: Record<string, any> | null;
    pack_size: string;
    price: string;
};

type Meta = {
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
};

type Filters = {
    q: string;
    supplier_ids: number[];
};

type SupplierOption = {
    id: number;
    label: string;
};

type Props = {
    products: ProductRow[];
    meta: Meta;
    filters: Filters;
    suppliers: SupplierOption[];
};

function buildExportUrl(filters: Filters): string {
    const params = new URLSearchParams();
    const q = filters.q.trim();
    if (q) {
        params.set('q', q);
    }
    filters.supplier_ids.forEach((id) => params.append('supplier_ids[]', String(id)));
    const qs = params.toString();
    return qs ? `${PRODUCTS_EXPORT_PATH}?${qs}` : PRODUCTS_EXPORT_PATH;
}

const PER_PAGE_OPTIONS = [10, 20, 50, 100];

export default function ProductsPage({ products, meta, filters, suppliers }: Props) {
    const [searchInput, setSearchInput] = useState(filters.q || '');
    const [selectedSupplierIds, setSelectedSupplierIds] = useState<number[]>(filters.supplier_ids || []);

    useEffect(() => {
        setSearchInput(filters.q);
        setSelectedSupplierIds(filters.supplier_ids);
    }, [filters.q, filters.supplier_ids.join(',')]);

    const breadcrumbs: BreadcrumbItem[] = useMemo(
        () => [
            { title: 'Home', href: '/' },
            { title: 'Shop', href: PRODUCTS_PATH },
            { title: 'Products', href: PRODUCTS_PATH },
        ],
        [],
    );

    const applyFilters = (overrides?: Record<string, string | number | number[] | undefined>) => {
        const payload = {
            q: searchInput || undefined,
            supplier_ids: selectedSupplierIds.length > 0 ? selectedSupplierIds : undefined,
            per_page: meta.per_page,
            ...overrides,
        };

        router.get(PRODUCTS_PATH, payload as any, { preserveState: true, preserveScroll: true });
    };

    const buildPageUrl = (pageNumber: number) => {
        const params = new URLSearchParams();
        if (searchInput) params.set('q', searchInput);
        selectedSupplierIds.forEach((id) => params.append('supplier_ids[]', String(id)));
        params.set('per_page', String(meta.per_page));
        params.set('page', String(pageNumber));
        return `${PRODUCTS_PATH}?${params.toString()}`;
    };

    const toggleSupplier = (id: number) => {
        setSelectedSupplierIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const exportHref = useMemo(() => buildExportUrl(filters), [filters.q, filters.supplier_ids.join(',')]);

    const supplierButtonLabel =
        selectedSupplierIds.length === 0
            ? 'All suppliers'
            : `${selectedSupplierIds.length} suppliers`;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />

            <div className="rounded border border-gray-200 bg-white">
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-base font-semibold text-caternet-red">Products</h1>
                    {/* <div className="flex items-center gap-2">
                        <Button asChild size="sm" className="rounded-sm bg-caternet-red text-xs text-white hover:bg-[#a00c26]">
                            <a href={exportHref}>
                                <Download className="mr-1 size-3.5" />
                                Export All
                            </a>
                        </Button>
                    </div> */}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-4 border-t border-gray-200 px-4 py-3">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-gray-700">Supplier:</span>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-8 text-xs rounded-sm px-4 flex items-center gap-1 border-gray-300 w-48 justify-between"
                                >
                                    <span className="truncate">{supplierButtonLabel}</span>
                                    <span className="text-[8px] shrink-0 text-gray-500">▼</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="max-h-72 w-64 overflow-y-auto">
                                <DropdownMenuLabel className="text-xs">Suppliers</DropdownMenuLabel>
                                {suppliers.length === 0 ? (
                                    <p className="px-2 py-1.5 text-xs text-muted-foreground">No suppliers</p>
                                ) : (
                                    suppliers.map((s) => (
                                        <DropdownMenuCheckboxItem
                                            key={s.id}
                                            checked={selectedSupplierIds.includes(s.id)}
                                            onCheckedChange={() => toggleSupplier(s.id)}
                                            onSelect={(e) => e.preventDefault()}
                                            className="text-xs"
                                        >
                                            {s.label}
                                        </DropdownMenuCheckboxItem>
                                    ))
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onSelect={(e) => {
                                        e.preventDefault();
                                        setSelectedSupplierIds([]);
                                    }}
                                    className="text-xs text-blue-600 cursor-pointer"
                                >
                                    Clear selection
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-xs font-medium">Search:</label>
                        <Input
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Name, SKU…"
                            className="h-8 w-48 rounded-sm text-xs"
                            onKeyDown={(e) => e.key === 'Enter' && applyFilters({ page: 1 })}
                        />
                        <Button
                            size="sm"
                            className="h-8 rounded-sm bg-caternet-red text-xs text-white hover:bg-[#a00c26]"
                            onClick={() => applyFilters({ page: 1 })}
                        >
                            Search
                        </Button>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 px-4 py-2">
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-7 rounded-sm text-xs"
                        onClick={() => router.reload({ only: ['products', 'meta', 'filters'] })}
                    >
                        <RefreshCw className="mr-1 size-3" />
                        Refresh
                    </Button>
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                        <span>
                            Page {meta.current_page} of {meta.last_page} | Total Records: {meta.total}
                        </span>
                        <div className="flex items-center gap-2">
                            <label>Items per page:</label>
                            <Select
                                value={String(meta.per_page)}
                                onValueChange={(v) => applyFilters({ per_page: Number(v), page: 1 })}
                            >
                                <SelectTrigger className="h-7 w-16 rounded-sm text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-sm">
                                    {PER_PAGE_OPTIONS.map((n) => (
                                        <SelectItem key={n} value={n.toString()} className="text-xs">
                                            {n}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                <div className="">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-200 bg-gray-50">
                                <th className="w-12 px-4 py-2 text-center text-xs font-semibold text-gray-700">
                                    <Camera className="mx-auto h-4 w-4 text-gray-500" />
                                </th>
                                <th className="px-4 py-2 text-xs font-semibold text-gray-700">Supplier</th>
                                <th className="px-4 py-2 text-xs font-semibold text-gray-700">Category</th>
                                <th className="px-4 py-2 text-xs font-semibold text-gray-700">SKU</th>
                                <th className="px-4 py-2 text-xs font-semibold text-gray-700">Product</th>
                                <th className="px-4 py-2 text-center text-xs font-semibold text-gray-700">^</th>
                                <th className="px-4 py-2 text-center text-xs font-semibold text-gray-700 w-10"></th>
                                <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700">Pack Size</th>
                                <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700">Price</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.length === 0 ? (
                                <tr>
                                    <td colSpan={9} className="px-4 py-8 text-center text-xs text-gray-500">
                                        No products match your filters.
                                    </td>
                                </tr>
                            ) : (
                                products.map((product) => {
                                    const delTemp = product.delivery_temperature?.charAt(0).toUpperCase() || 'N';

                                    let presentAllergens: string[] = [];
                                    if (product.allergens) {
                                        presentAllergens = ALLERGEN_KEYS.filter(k => product.allergens?.[k] === true || product.allergens?.[k] === 1).map(formatAllergenName);
                                    }

                                    return (
                                        <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                                            <td className="px-4 py-2 text-center text-xs text-gray-900">
                                                <div className="mx-auto flex h-8 w-8 items-center justify-center overflow-hidden border border-gray-200 bg-gray-100">
                                                    {product.image ? (
                                                        <img src={product.image} alt="" className="max-h-full max-w-full object-contain" />
                                                    ) : (
                                                        <span className="text-[8px] text-gray-400">—</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-2 text-xs text-gray-900">{product.supplier}</td>
                                            <td className="px-4 py-2 text-xs text-gray-900">{product.category_name}</td>
                                            <td className="px-4 py-2 text-xs text-gray-900">{product.sku}</td>
                                            <td className="px-4 py-2 text-xs font-semibold text-gray-900">{product.name}</td>
                                            <td className="px-4 py-2 text-center text-xs font-semibold text-gray-700">
                                                {delTemp}
                                            </td>
                                            <td className="px-4 py-2 text-center relative group isolate">
                                                <div className="cursor-help inline-flex justify-center w-full">
                                                    <NutritionIcon />
                                                </div>
                                                <div className="absolute right-full top-1/2 -translate-y-1/2 mr-3 w-64 bg-white border border-gray-200 shadow-xl rounded-sm p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 text-left">
                                                    <h4 className="font-bold text-gray-900 mb-1 border-b border-gray-200 pb-1 w-full text-xs box-border">Allergens</h4>
                                                    <p className="text-gray-700 text-xs mb-3">
                                                        {presentAllergens.length > 0 ? presentAllergens.join(', ') : 'No allergens present'}
                                                    </p>

                                                    <h4 className="font-bold text-gray-900 mb-1 border-b border-gray-200 pb-1 w-full text-xs box-border">Nutritional Analysis</h4>
                                                    <div className="space-y-1">
                                                        <div className="flex justify-between text-xs text-gray-700">
                                                            <span>Energy:</span>
                                                            <span>{product.nutritional_info?.kcal || '0.0'} kcal</span>
                                                        </div>
                                                        <div className="flex justify-between text-xs text-gray-700">
                                                            <span>Protein:</span>
                                                            <span>{product.nutritional_info?.protein || '0.0'} g</span>
                                                        </div>
                                                        <div className="flex justify-between text-xs text-gray-700">
                                                            <span>Carbohydrate:</span>
                                                            <span>{product.nutritional_info?.carbohydrate || '0.0'} g</span>
                                                        </div>
                                                        <div className="flex justify-between text-xs text-gray-700">
                                                            <span>Sugars:</span>
                                                            <span>{product.nutritional_info?.sugars || '0.0'} g</span>
                                                        </div>
                                                        <div className="flex justify-between text-xs text-gray-700">
                                                            <span>Fat:</span>
                                                            <span>{product.nutritional_info?.fat || '0.0'} g</span>
                                                        </div>
                                                        <div className="flex justify-between text-xs text-gray-700">
                                                            <span>Saturates:</span>
                                                            <span>{product.nutritional_info?.saturates || '0.0'} g</span>
                                                        </div>
                                                        <div className="flex justify-between text-xs text-gray-700">
                                                            <span>Fibre:</span>
                                                            <span>{product.nutritional_info?.fibre || '0.0'} g</span>
                                                        </div>
                                                        <div className="flex justify-between text-xs text-gray-700">
                                                            <span>Salt:</span>
                                                            <span>{product.nutritional_info?.salt || '0.0'} g</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2 text-right text-xs text-gray-900">{product.pack_size}</td>
                                            <td className="px-4 py-2 text-right text-xs font-bold text-gray-900 font-mono tracking-tight">{Number(product.price).toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })}</td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {meta.last_page > 1 && (
                    <div className="flex items-center justify-center gap-1 border-t border-gray-200 px-4 py-3">
                        <Link
                            href={meta.current_page > 1 ? buildPageUrl(1) : '#'}
                            className={meta.current_page <= 1 ? 'pointer-events-none opacity-50' : ''}
                        >
                            <Button variant="outline" size="icon" className="h-7 w-7 rounded-sm" disabled={meta.current_page <= 1}>
                                <ChevronLeft className="size-3" />
                            </Button>
                        </Link>
                        {Array.from({ length: Math.min(5, meta.last_page) }, (_, i) => {
                            const pageNumber = meta.current_page <= 3 ? i + 1 : Math.min(meta.current_page - 2 + i, meta.last_page);
                            return (
                                <Link key={pageNumber} href={buildPageUrl(pageNumber)}>
                                    <Button
                                        variant={meta.current_page === pageNumber ? 'default' : 'outline'}
                                        size="sm"
                                        className={`h-7 w-7 rounded-sm text-xs ${meta.current_page === pageNumber ? 'bg-caternet-red text-white' : ''}`}
                                    >
                                        {pageNumber}
                                    </Button>
                                </Link>
                            );
                        })}
                        <Link
                            href={meta.current_page < meta.last_page ? buildPageUrl(meta.last_page) : '#'}
                            className={meta.current_page >= meta.last_page ? 'pointer-events-none opacity-50' : ''}
                        >
                            <Button variant="outline" size="icon" className="h-7 w-7 rounded-sm" disabled={meta.current_page >= meta.last_page}>
                                <ChevronRight className="size-3" />
                            </Button>
                        </Link>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
