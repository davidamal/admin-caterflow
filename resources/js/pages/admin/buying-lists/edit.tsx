import { Head, Link, useForm } from '@inertiajs/react';
import { ChevronLeft, Search, Save, ChevronRight, ListChecks, CircleCheck } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type Product = {
    id: number;
    name: string;
    code: string;
    contract_price: number;
};

type Props = {
    abl: {
        id: number;
        connection_id: number;
        name: string;
        is_active: boolean;
        product_ids: number[];
        prices: Record<number, string | number>;
    };
    connection: {
        organisation_name: string;
        supplier_name: string;
    };
    available_products: Product[];
};

export default function BuyingListsEdit({ abl, connection, available_products }: Props) {
    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [isEditingPrices, setIsEditingPrices] = useState(false);
    const itemsPerPage = 50;

    const { data, setData, put, processing } = useForm({
        name: abl.name,
        is_active: abl.is_active,
        product_ids: [...abl.product_ids],
        prices: { ...abl.prices },
    });

    const filteredProducts = useMemo(() => {
        return available_products.filter(p =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.code.toLowerCase().includes(search.toLowerCase())
        );
    }, [available_products, search]);

    useEffect(() => {
        setCurrentPage(1);
    }, [search]);

    const paginatedProducts = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredProducts.slice(start, start + itemsPerPage);
    }, [filteredProducts, currentPage]);

    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

    const toggleProduct = (productId: number) => {
        if (isEditingPrices) return; // Disable selection in price edit mode
        
        const current = [...data.product_ids];
        const index = current.indexOf(productId);
        if (index > -1) {
            current.splice(index, 1);
        } else {
            current.push(productId);
        }
        setData('product_ids', current);
    };

    const handlePriceChange = (productId: number, price: string) => {
        const newPrices = { ...data.prices, [productId]: price };
        setData(d => ({
            ...d,
            prices: newPrices,
            // In price edit mode, if they type a price, we ensure it's selected
            product_ids: price !== '' ? Array.from(new Set([...d.product_ids, productId])) : d.product_ids
        }));
    };

    const selectPage = () => {
        if (isEditingPrices) return;
        const pageIds = paginatedProducts.map(p => p.id);
        const allPageSelected = pageIds.every(id => data.product_ids.includes(id));
        if (allPageSelected) {
            setData('product_ids', data.product_ids.filter(id => !pageIds.includes(id)));
        } else {
            setData('product_ids', Array.from(new Set([...data.product_ids, ...pageIds])));
        }
    };

    const selectAllMatching = () => {
        if (isEditingPrices) return;
        const matchingIds = filteredProducts.map(p => p.id);
        const allSelected = matchingIds.every(id => data.product_ids.includes(id));
        if (allSelected) {
            setData('product_ids', data.product_ids.filter(id => !matchingIds.includes(id)));
        } else {
            setData('product_ids', Array.from(new Set([...data.product_ids, ...matchingIds])));
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/admin/buying-lists/${abl.id}`, {
            onSuccess: () => setIsEditingPrices(false),
            preserveScroll: true
        });
    };

    const breadcrumbs: BreadcrumbItem[] = useMemo(() => [
        { title: 'Dashboard', href: dashboard.url() },
        { title: 'Buying Lists', href: '/admin/buying-lists' },
        { title: abl.name, href: '#' },
    ], [abl.name]);

    const PaginationControls = () => (
        <div className="flex items-center gap-1">
            <Button type="button" variant="outline" size="sm" className="h-7 text-[10px] px-2" disabled={currentPage === 1} onClick={() => { setCurrentPage(p => p - 1); window.scrollTo(0, 0); }}>
                <ChevronLeft className="size-3 mr-1" /> Prev
            </Button>
            <div className="px-2 text-[10px] font-bold text-gray-500">
                {currentPage} / {totalPages}
            </div>
            <Button type="button" variant="outline" size="sm" className="h-7 text-[10px] px-2" disabled={currentPage === totalPages} onClick={() => { setCurrentPage(p => p + 1); window.scrollTo(0, 0); }}>
                Next <ChevronRight className="size-3 ml-1" />
            </Button>
        </div>
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit - ${abl.name}`} />

            <form onSubmit={submit} className="pb-20">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-4">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-lg font-bold text-gray-900 tracking-tight">Curate {abl.name}</h1>
                            <p className="text-[10px] text-gray-500 mt-1 uppercase font-bold tracking-wider">{connection.supplier_name} <ChevronRight className="inline size-2 mx-1" /> {connection.organisation_name}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-lg mr-2">
                            <Checkbox
                                id="is_active"
                                checked={data.is_active}
                                onCheckedChange={(v) => setData('is_active', !!v)}
                            />
                            <label htmlFor="is_active" className="text-[10px] font-bold text-gray-600 cursor-pointer uppercase tracking-tight">Active</label>
                        </div>
                        
                        {!isEditingPrices ? (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsEditingPrices(true)}
                                className="h-8 rounded-lg text-xs font-bold border-gray-200"
                            >
                                <Save className="mr-1.5 size-3.5" />
                                Edit Pricing
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsEditingPrices(false)}
                                className="h-8 rounded-lg text-xs font-bold bg-indigo-50 border-indigo-200 text-indigo-600"
                            >
                                <ListChecks className="mr-1.5 size-3.5" />
                                Selection Mode
                            </Button>
                        )}

                        <Button
                            type="submit"
                            disabled={processing}
                            className="bg-caternet-red hover:bg-[#a00c26] h-8 rounded-lg text-xs font-bold shadow-lg shadow-red-900/10"
                        >
                            <Save className="mr-1.5 size-3.5" />
                            {processing ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm mb-4 sticky top-4 z-10">
                    <div className="p-3 flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Label htmlFor="abl_name" className="text-[10px] uppercase tracking-widest text-gray-400 font-bold whitespace-nowrap">List Name:</Label>
                            <Input
                                id="abl_name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="h-8 text-xs w-48 rounded-lg"
                            />
                        </div>
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-gray-400" />
                            <Input
                                placeholder="Search products..."
                                className="pl-8 h-8 text-[11px] rounded-lg border-gray-200"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        
                        <div className="flex items-center gap-4 ml-auto">
                            {!isEditingPrices && (
                                <div className="flex items-center gap-2 border-r border-gray-100 pr-4">
                                    <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-[10px] font-bold uppercase text-gray-500 hover:text-caternet-red" onClick={selectPage}>
                                        <ListChecks className="size-3.5 mr-1" /> Page
                                    </Button>
                                    <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-[10px] font-bold uppercase text-gray-500 hover:text-emerald-600" onClick={selectAllMatching}>
                                        <CircleCheck className="size-3.5 mr-1" /> All ({filteredProducts.length})
                                    </Button>
                                </div>
                            )}
                            <PaginationControls />
                        </div>
                    </div>
                </div>

                {/* Product Table */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    {/* Table Header */}
                    <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/20 flex items-center gap-4 shrink-0 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                        <div className="w-10 flex justify-center">
                            {isEditingPrices ? <ListChecks className="size-3.5 text-gray-200" /> : <CircleCheck className="size-3.5" />}
                        </div>
                        <div className="flex-1">Product Description</div>
                        <div className="w-32 text-right">Contract Price</div>
                        <div className="w-40 text-right">Selling Price</div>
                    </div>

                    {/* Product Rows */}
                    <div className="divide-y divide-gray-50">
                        {paginatedProducts.length === 0 ? (
                            <div className="p-20 text-center text-sm text-gray-400 italic">No products match your search.</div>
                        ) : (
                            paginatedProducts.map((p) => {
                                const isSelected = data.product_ids.includes(p.id);
                                const sellingPrice = data.prices[p.id] ?? '';
                                
                                return (
                                    <div
                                        key={p.id}
                                        className={`px-4 py-2 flex items-center gap-4 transition-colors ${isSelected ? 'bg-emerald-50/30' : 'hover:bg-gray-50/10'}`}
                                    >
                                        <div className="w-10 flex justify-center">
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                disabled={isEditingPrices}
                                                onChange={() => toggleProduct(p.id)}
                                                className={`size-4 shrink-0 rounded border-gray-300 accent-[#c8102e] ${isEditingPrices ? 'opacity-20 cursor-not-allowed' : 'cursor-pointer'}`}
                                            />
                                        </div>
                                        
                                        <div className="flex-1 min-w-0" onClick={() => !isEditingPrices && toggleProduct(p.id)}>
                                            <div className="flex flex-col">
                                                <span className="text-[12px] font-bold text-gray-900 leading-tight truncate">{p.name}</span>
                                                <span className="text-[9px] text-gray-400 font-mono mt-0.5 uppercase tracking-wider">SKU: {p.code}</span>
                                            </div>
                                        </div>

                                        <div className="w-32 text-right flex flex-col items-end">
                                            <span className="text-[11px] font-medium text-gray-500">£{parseFloat(p.contract_price.toString()).toFixed(2)}</span>
                                            <span className="text-[8px] text-gray-300 uppercase font-bold tracking-tighter">Contract</span>
                                        </div>

                                        <div className="w-40 text-right">
                                            {isEditingPrices ? (
                                                <div className="relative">
                                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[11px] font-bold">£</div>
                                                    <Input
                                                        type="number"
                                                        step="0.01"
                                                        value={sellingPrice}
                                                        onChange={(e) => handlePriceChange(p.id, e.target.value)}
                                                        placeholder={parseFloat(p.contract_price.toString()).toFixed(2)}
                                                        className={`h-9 pl-6 pr-2 text-right text-[12px] font-bold rounded-lg border-gray-200 focus:ring-caternet-red/20 focus:border-caternet-red ${sellingPrice !== '' ? 'bg-white text-caternet-red border-caternet-red/40' : 'bg-gray-50/50'}`}
                                                    />
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-end">
                                                    <span className={`text-[12px] font-bold ${sellingPrice !== '' ? 'text-caternet-red' : 'text-gray-900'}`}>
                                                        £{sellingPrice !== '' ? parseFloat(sellingPrice.toString()).toFixed(2) : parseFloat(p.contract_price.toString()).toFixed(2)}
                                                    </span>
                                                    {sellingPrice !== '' && <span className="text-[8px] text-caternet-red/60 uppercase font-bold tracking-tighter">Snapshotted</span>}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Bottom Pagination */}
                <div className="mt-6 flex items-center justify-between bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                    <span className="text-[11px] text-gray-500 font-medium">
                        Showing {paginatedProducts.length} of {filteredProducts.length} matching products
                    </span>
                    <PaginationControls />
                </div>
            </form>
        </AppLayout>
    );
}
