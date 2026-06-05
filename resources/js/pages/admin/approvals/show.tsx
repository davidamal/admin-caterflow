import { Head, Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, CheckCircle, AlertCircle, TrendingUp, TrendingDown, Package, FileCheck, XCircle, Search, CircleCheck } from 'lucide-react';
import { useCallback, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

// Simple debounce implementation to avoid dependency issues
function debounce<T extends (...args: any[]) => any>(func: T, wait: number) {
    let timeout: ReturnType<typeof setTimeout> | null = null;
    return (...args: Parameters<T>) => {
        if (timeout) clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
}

type ProductDiff = {
    id: number;
    product_name: string;
    product_code: string;
    old_price: number | null;
    new_price: number;
    diff_percent: number | null;
    is_new: boolean;
    is_approved: boolean;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Props = {
    upload: {
        id: number;
        supplier_name: string;
        contract_name: string;
        organisation_name: string;
        filename: string;
        created_at: string;
    };
    products: {
        data: ProductDiff[];
        links: PaginationLink[];
        meta: {
            current_page: number;
            last_page: number;
            total: number;
        };
    };
    stats: {
        new_products: number;
        increases: number;
        savings: number;
    };
    filters: {
        search: string;
    };
};

export default function ApprovalsShow({ upload, products, stats, filters }: Props) {
    const [isApproving, setIsApproving] = useState(false);
    const [isRejecting, setIsRejecting] = useState(false);
    const [search, setSearch] = useState(filters.search);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Approvals', href: '/admin/approvals' },
        { title: `Batch Review`, href: `/admin/approvals/${upload.id}` },
    ];

    const debouncedSearch = useCallback(
        debounce((value: string) => {
            router.get(
                `/admin/approvals/${upload.id}`,
                { search: value },
                { preserveState: true, replace: true }
            );
        }, 300),
        [upload.id]
    );

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearch(value);
        debouncedSearch(value);
    };

    const toggleSelection = (id: number) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        const selectableIds = products.data.filter(p => !p.is_approved).map(p => p.id);
        if (selectedIds.length === selectableIds.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(selectableIds);
        }
    };

    const handleApprove = () => {
        const message = selectedIds.length > 0
            ? `Are you sure you want to approve ${selectedIds.length} selected items?`
            : 'Are you sure you want to approve ALL items in this batch?';

        if (confirm(message)) {
            setIsApproving(true);
            router.post(`/admin/approvals/${upload.id}/approve`, {
                item_ids: selectedIds
            }, {
                onSuccess: () => setSelectedIds([]),
                onFinish: () => setIsApproving(false)
            });
        }
    };

    const handleReject = () => {
        if (confirm('Are you sure you want to reject this batch? These prices will NOT be used.')) {
            setIsRejecting(true);
            router.post(`/admin/approvals/${upload.id}/reject`, {}, {
                onFinish: () => setIsRejecting(false)
            });
        }
    };

    const selectableCount = products.data.filter(p => !p.is_approved).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Review Batch #${upload.id}`} />

            <div className="space-y-4 max-w-[1400px] mx-auto pb-10">
                {/* Compact Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-3">
                        {/* <Link href="/admin/approvals">
                             <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-gray-100">
                                <ChevronLeft className="size-4" />
                            </Button>
                        </Link> */}
                        <div>
                            <h1 className="text-lg font-bold text-gray-900 tracking-tight">Review Pricing Batch</h1>
                            <p className="text-[10px] text-gray-500 mt-0.5">
                                <span className="font-bold text-caternet-red">{upload.supplier_name}</span>
                                <span className="mx-2 text-gray-300">/</span>
                                <span className="font-bold text-gray-700">{upload.organisation_name}</span>
                                <span className="mx-2 text-gray-300">/</span>
                                <span className="font-mono text-[9px] bg-gray-50 px-1.5 py-0.5 rounded">{upload.filename}</span>
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Compact Pagination */}
                        <div className="flex items-center gap-1 border-r border-gray-100 pr-3 mr-1">
                            {products.links.find(l => l.label.includes('Previous'))?.url ? (
                                <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] font-bold text-gray-400 hover:text-caternet-red" asChild>
                                    <Link href={products.links.find(l => l.label.includes('Previous'))!.url!}>
                                        <ChevronLeft className="size-3 mr-1" /> Prev
                                    </Link>
                                </Button>
                            ) : (
                                <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] font-bold text-gray-200 cursor-not-allowed" disabled>
                                    <ChevronLeft className="size-3 mr-1" /> Prev
                                </Button>
                            )}

                            <div className="px-2 text-[10px] font-black text-gray-400">
                                {products.meta.current_page} <span className="mx-0.5 text-gray-200">/</span> {products.meta.last_page}
                            </div>

                            {products.links.find(l => l.label.includes('Next'))?.url ? (
                                <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] font-bold text-gray-400 hover:text-caternet-red" asChild>
                                    <Link href={products.links.find(l => l.label.includes('Next'))!.url!}>
                                        Next <ChevronRight className="size-3 ml-1" />
                                    </Link>
                                </Button>
                            ) : (
                                <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] font-bold text-gray-200 cursor-not-allowed" disabled>
                                    Next <ChevronRight className="size-3 ml-1" />
                                </Button>
                            )}
                        </div>

                        <Button
                            variant="outline"
                            onClick={handleReject}
                            disabled={isRejecting || isApproving}
                            className="h-8 rounded-lg text-[11px] font-bold text-red-600 border-red-100 hover:bg-red-50"
                        >
                            <XCircle className="mr-1.5 size-3.5" />
                            Reject Batch
                        </Button>
                        <Button
                            onClick={handleApprove}
                            disabled={isApproving || isRejecting}
                            className="bg-caternet-red hover:bg-[#a00c26] h-8 rounded-lg text-[11px] font-bold shadow-lg shadow-red-900/10"
                        >
                            <FileCheck className="mr-1.5 size-3.5" />
                            {isApproving ? 'Approving...' : selectedIds.length > 0 ? `Approve Selected (${selectedIds.length})` : 'Approve All'}
                        </Button>
                    </div>
                </div>

                {/* Stats Summary - More Minimal */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3">
                        <div className="size-8 rounded-lg bg-red-50 flex items-center justify-center text-red-600">
                            <TrendingUp className="size-4" />
                        </div>
                        <div>
                            <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Increases</p>
                            <p className="text-lg font-black text-gray-900">{stats.increases}</p>
                        </div>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3">
                        <div className="size-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                            <TrendingDown className="size-4" />
                        </div>
                        <div>
                            <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Savings</p>
                            <p className="text-lg font-black text-gray-900">{stats.savings}</p>
                        </div>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3">
                        <div className="size-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                            <Package className="size-4" />
                        </div>
                        <div>
                            <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">New Items</p>
                            <p className="text-lg font-black text-gray-900">{stats.new_products}</p>
                        </div>
                    </div>
                </div>

                {/* Product List Section */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
                    <div className="p-3 border-b border-gray-50 bg-gray-50/30 flex items-center justify-between">
                        <div className="relative w-full max-w-sm">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-gray-400" />
                            <Input
                                placeholder="Search by name or code..."
                                value={search}
                                onChange={handleSearchChange}
                                className="pl-8 h-8 text-[11px] rounded-lg border-gray-200 focus:ring-caternet-red/20"
                            />
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="flex items-center gap-1 border-r border-gray-100">
                                {products.links.find(l => l.label.includes('Previous'))?.url ? (
                                    <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] font-bold text-gray-400 hover:text-caternet-red" asChild>
                                        <Link href={products.links.find(l => l.label.includes('Previous'))!.url!}>
                                            <ChevronLeft className="size-3 mr-1" /> Prev
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] font-bold text-gray-200 cursor-not-allowed" disabled>
                                        <ChevronLeft className="size-3 mr-1" /> Prev
                                    </Button>
                                )}

                                <div className="px-2 text-[10px] font-black text-gray-400">
                                    {products.meta.current_page} <span className="mx-0.5 text-gray-200">/</span> {products.meta.last_page}
                                </div>

                                {products.links.find(l => l.label.includes('Next'))?.url ? (
                                    <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] font-bold text-gray-400 hover:text-caternet-red" asChild>
                                        <Link href={products.links.find(l => l.label.includes('Next'))!.url!}>
                                            Next <ChevronRight className="size-3 ml-1" />
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] font-bold text-gray-200 cursor-not-allowed" disabled>
                                        Next <ChevronRight className="size-3 ml-1" />
                                    </Button>
                                )}
                            </div>
                            <div className="text-[10px] text-gray-400 font-medium">
                                Showing {products.data.length} of {products.meta.total} products
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/20">
                                    <th className="w-10 px-4 py-2">
                                        <Checkbox
                                            checked={selectableCount > 0 && selectedIds.length === selectableCount}
                                            onCheckedChange={toggleSelectAll}
                                            disabled={selectableCount === 0}
                                        />
                                    </th>
                                    <th className="px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-gray-400">Product</th>
                                    <th className="px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-gray-400">Old Price</th>
                                    <th className="px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-gray-400">New Price</th>
                                    <th className="px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-gray-400">Diff</th>
                                    <th className="px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-gray-400 text-right">Label</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {products.data.map((p) => (
                                    <tr key={p.id} className={`hover:bg-gray-50/50 transition-colors ${p.is_approved ? 'bg-emerald-50/20' : ''}`}>
                                        <td className="px-4 py-2.5">
                                            <Checkbox
                                                checked={selectedIds.includes(p.id) || p.is_approved}
                                                onCheckedChange={() => toggleSelection(p.id)}
                                                disabled={p.is_approved}
                                            />
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-bold text-gray-900 leading-tight">{p.product_name}</span>
                                                <span className="text-[9px] text-gray-400 font-mono mt-0.5 uppercase tracking-tighter">#{p.product_code}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <span className="text-[10px] text-gray-400 font-medium">
                                                {p.old_price ? `£${p.old_price.toFixed(2)}` : '\u2014'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <span className="text-[11px] font-bold text-gray-900">
                                                £{p.new_price.toFixed(2)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2.5">
                                            {p.diff_percent !== null ? (
                                                <div className={`flex items-center gap-1 text-[10px] font-bold ${p.diff_percent > 0 ? 'text-red-600' : p.diff_percent < 0 ? 'text-emerald-600' : 'text-gray-400'
                                                    }`}>
                                                    {p.diff_percent > 0 ? <TrendingUp className="size-3" /> : p.diff_percent < 0 ? <TrendingDown className="size-3" /> : null}
                                                    {p.diff_percent === 0 ? '0%' : `${Math.abs(p.diff_percent)}%`}
                                                </div>
                                            ) : (
                                                <span className="text-[9px] text-gray-300 font-medium italic">New Item</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-2.5 text-right">
                                            {p.is_approved ? (
                                                <span className="bg-emerald-600 text-white px-1.5 py-0.5 rounded text-[8px] font-black uppercase inline-flex items-center gap-1">
                                                    <CircleCheck className="size-2.5" /> Live
                                                </span>
                                            ) : p.is_new ? (
                                                <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">New Link</span>
                                            ) : p.diff_percent && p.diff_percent > 0 ? (
                                                <span className="bg-red-50 text-red-700 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">Increase</span>
                                            ) : p.diff_percent && p.diff_percent < 0 ? (
                                                <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">Saving</span>
                                            ) : (
                                                <span className="bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">Unchanged</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Bar */}
                    <div className="px-4 py-3 border-t border-gray-50 bg-gray-50/20 flex items-center justify-between">
                        <div className="text-[10px] text-gray-500 font-medium italic">
                            Prices reconciled against current approved contract versions
                        </div>
                        <div className="flex items-center gap-1">
                            {products.links.map((link, i) => (
                                <Link
                                    key={i}
                                    href={link.url || '#'}
                                    disabled={!link.url}
                                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${link.active
                                        ? 'bg-caternet-red text-white shadow-md shadow-red-900/10'
                                        : link.url
                                            ? 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
                                            : 'text-gray-300 cursor-not-allowed'
                                        }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
