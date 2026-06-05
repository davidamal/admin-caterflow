import { Head, Link, useForm } from '@inertiajs/react';
import { ChevronLeft, Search, Save, Users, ListTodo, CircleCheck, ChevronRight, ListChecks } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

type Product = {
    id: number;
    name: string;
    code: string;
    price: number;
};

type Member = {
    id: number;
    name: string;
};

type Props = {
    abl: {
        id: number;
        connection_id: number;
        name: string;
        is_active: boolean;
        product_ids: number[];
        assigned_organisation_ids: number[];
    };
    connection: {
        organisation_name: string;
        supplier_name: string;
    };
    members: Member[];
    available_products: Product[];
};

export default function ABLEdit({ abl, connection, available_products, members }: Props) {
    const [activeTab, setActiveTab] = useState<'products' | 'members'>('products');
    const [search, setSearch] = useState('');
    const [memberSearch, setMemberSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 30;

    const { data, setData, put, processing } = useForm({
        name: abl.name,
        is_active: abl.is_active,
        product_ids: [...abl.product_ids],
        assigned_organisation_ids: [...abl.assigned_organisation_ids],
    });

    const filteredProducts = useMemo(() => {
        return available_products.filter(p =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.code.toLowerCase().includes(search.toLowerCase())
        );
    }, [available_products, search]);

    // Reset pagination when search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [search]);

    const paginatedProducts = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredProducts.slice(start, start + itemsPerPage);
    }, [filteredProducts, currentPage]);

    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

    const filteredMembers = useMemo(() => {
        return members.filter(m =>
            m.name.toLowerCase().includes(memberSearch.toLowerCase())
        );
    }, [members, memberSearch]);

    const toggleProduct = (productId: number) => {
        const current = [...data.product_ids];
        const index = current.indexOf(productId);
        if (index > -1) {
            current.splice(index, 1);
        } else {
            current.push(productId);
        }
        setData('product_ids', current);
    };

    const toggleMember = (memberId: number) => {
        const current = [...data.assigned_organisation_ids];
        const index = current.indexOf(memberId);
        if (index > -1) {
            current.splice(index, 1);
        } else {
            current.push(memberId);
        }
        setData('assigned_organisation_ids', current);
    };

    const selectPage = () => {
        const pageIds = paginatedProducts.map(p => p.id);
        const allPageSelected = pageIds.every(id => data.product_ids.includes(id));

        if (allPageSelected) {
            setData('product_ids', data.product_ids.filter(id => !pageIds.includes(id)));
        } else {
            const uniqueIds = Array.from(new Set([...data.product_ids, ...pageIds]));
            setData('product_ids', uniqueIds);
        }
    };

    const selectAllMatching = () => {
        const matchingIds = filteredProducts.map(p => p.id);
        const allMatchingSelected = matchingIds.every(id => data.product_ids.includes(id));

        if (allMatchingSelected) {
            setData('product_ids', data.product_ids.filter(id => !matchingIds.includes(id)));
        } else {
            const uniqueIds = Array.from(new Set([...data.product_ids, ...matchingIds]));
            setData('product_ids', uniqueIds);
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/admin/abl/${abl.id}`);
    };

    const breadcrumbs: BreadcrumbItem[] = useMemo(() => [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Connections', href: '/admin/connections' },
        { title: 'ABLs', href: `/admin/connections/${abl.connection_id}/abl` },
        { title: 'Edit List', href: '#' },
    ], [abl.connection_id]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ABL - ${abl.name}`} />

            <form onSubmit={submit} className="flex flex-col overflow-hidden" style={{ height: 'calc(100vh - 10rem)' }}>
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-4 shrink-0">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-lg font-bold text-gray-900 tracking-tight">ABL Builder</h1>
                            <p className="text-[10px] text-gray-500 mt-1">{connection.supplier_name} &rarr; {connection.organisation_name}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-lg mr-2">
                            <Checkbox
                                id="is_active"
                                checked={data.is_active}
                                onCheckedChange={(v) => setData('is_active', !!v)}
                            />
                            <label htmlFor="is_active" className="text-[10px] font-bold text-gray-600 cursor-pointer uppercase tracking-tight">Active List</label>
                        </div>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="bg-caternet-red hover:bg-[#a00c26] h-8 rounded-lg text-xs font-bold shadow-lg shadow-red-900/10"
                        >
                            <Save className="mr-1.5 size-3.5" />
                            {processing ? 'Saving...' : 'Save Buying List'}
                        </Button>
                    </div>
                </div>

                {/* Content Area */}
                <div className="grid gap-4 lg:grid-cols-4 flex-1 min-h-0">
                    {/* Filter Sidebar */}
                    <div className="space-y-4 lg:col-span-1 overflow-y-auto pr-2">
                        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
                            <div>
                                <Label htmlFor="abl_name" className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">List Name</Label>
                                <Input
                                    id="abl_name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="h-8 text-xs mt-1"
                                />
                            </div>

                            <div className="pt-2 flex flex-col gap-1">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('products')}
                                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-colors ${activeTab === 'products' ? 'bg-red-50 text-caternet-red' : 'text-gray-500 hover:bg-gray-50'
                                        }`}
                                >
                                    <span className="flex items-center gap-2">
                                        <ListTodo className="size-3.5" />
                                        Selected Products
                                    </span>
                                    <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${activeTab === 'products' ? 'bg-white' : 'bg-gray-100'}`}>
                                        {data.product_ids.length}
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('members')}
                                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-colors ${activeTab === 'members' ? 'bg-red-50 text-caternet-red' : 'text-gray-500 hover:bg-gray-50'
                                        }`}
                                >
                                    <span className="flex items-center gap-2">
                                        <Users className="size-3.5" />
                                        Target Members
                                    </span>
                                    <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${activeTab === 'members' ? 'bg-white' : 'bg-gray-100'}`}>
                                        {data.assigned_organisation_ids.length}
                                    </span>
                                </button>
                            </div>
                        </div>

                        <div className="bg-amber-50 rounded-xl p-4 border border-amber-100 flex gap-3">
                            <CircleCheck className="size-5 text-amber-600 shrink-0" />
                            <p className="text-[10px] text-amber-800 leading-relaxed font-medium">
                                {activeTab === 'products'
                                    ? "Select the specific products that should be included in this buying list."
                                    : "Assign this list to specific sites. Sites not assigned to any list will see the full catalog by default."}
                            </p>
                        </div>
                    </div>

                    {/* Main Selection Area */}
                    <div className="lg:col-span-3 flex flex-col min-h-0 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                        {activeTab === 'products' ? (
                            <>
                                <div className="p-3 border-b border-gray-100 bg-gray-50/30 flex items-center justify-between shrink-0">
                                    <div className="relative w-full max-w-sm">
                                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-gray-400" />
                                        <Input
                                            placeholder="Search products by name or code..."
                                            className="pl-8 h-8 text-[11px] rounded-lg border-gray-200"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                        />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 px-2 text-[10px] font-bold uppercase text-gray-500 hover:text-caternet-red flex items-center gap-1.5"
                                            onClick={selectPage}
                                        >
                                            <ListChecks className="size-3.5" />
                                            Page
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 px-2 text-[10px] font-bold uppercase text-gray-500 hover:text-emerald-600 flex items-center gap-1.5"
                                            onClick={selectAllMatching}
                                        >
                                            <CircleCheck className="size-3.5" />
                                            All ({filteredProducts.length})
                                        </Button>
                                    </div>
                                </div>
                                <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
                                    {paginatedProducts.length === 0 ? (
                                        <div className="p-12 text-center text-xs text-gray-400 italic">No products match your search.</div>
                                    ) : (
                                        paginatedProducts.map((p) => {
                                            const isSelected = data.product_ids.includes(p.id);
                                            return (
                                                <div
                                                    key={p.id}
                                                    className={`p-3 flex items-center justify-between cursor-pointer transition-colors ${isSelected ? 'bg-emerald-50/40' : 'hover:bg-gray-50/50'
                                                        }`}
                                                    onClick={() => toggleProduct(p.id)}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            readOnly
                                                            className="size-4 shrink-0 rounded border-gray-300 text-caternet-red focus:ring-caternet-red accent-[#c8102e] cursor-pointer"
                                                        />
                                                        <div className="flex flex-col">
                                                            <span className="text-[11px] font-bold text-gray-900 leading-tight">{p.name}</span>
                                                            <span className="text-[9px] text-gray-400 font-mono mt-0.5">#{p.code}</span>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className="text-[11px] font-bold text-gray-900">£{parseFloat(p.price.toString()).toFixed(2)}</span>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                                {/* Pagination Footer */}
                                {totalPages > 1 && (
                                    <div className="p-3 border-t border-gray-100 bg-gray-50/30 flex items-center justify-between shrink-0">
                                        <span className="text-[10px] text-gray-500 font-medium">
                                            Page {currentPage} of {totalPages} ({filteredProducts.length} results)
                                        </span>
                                        <div className="flex items-center gap-1">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="h-7 text-[10px] px-2"
                                                disabled={currentPage === 1}
                                                onClick={() => setCurrentPage(prev => prev - 1)}
                                            >
                                                <ChevronLeft className="size-3 mr-1" /> Prev
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="h-7 text-[10px] px-2"
                                                disabled={currentPage === totalPages}
                                                onClick={() => setCurrentPage(prev => prev + 1)}
                                            >
                                                Next <ChevronRight className="size-3 ml-1" />
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <>
                                <div className="p-3 border-b border-gray-100 bg-gray-50/30 flex items-center justify-between shrink-0">
                                    <div className="relative w-full max-w-sm">
                                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-gray-400" />
                                        <Input
                                            placeholder="Search members by name..."
                                            className="pl-8 h-8 text-[11px] rounded-lg border-gray-200"
                                            value={memberSearch}
                                            onChange={(e) => setMemberSearch(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
                                    {filteredMembers.length === 0 ? (
                                        <div className="p-12 text-center text-xs text-gray-400 italic">No members found in this consortium.</div>
                                    ) : (
                                        filteredMembers.map((m) => {
                                            const isSelected = data.assigned_organisation_ids.includes(m.id);
                                            return (
                                                <div
                                                    key={m.id}
                                                    className={`p-3 flex items-center gap-3 cursor-pointer transition-colors ${isSelected ? 'bg-blue-50/30' : 'hover:bg-gray-50/50'
                                                        }`}
                                                    onClick={() => toggleMember(m.id)}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        readOnly
                                                        className="size-4 shrink-0 rounded border-gray-300 text-caternet-red focus:ring-caternet-red accent-[#c8102e] cursor-pointer"
                                                    />
                                                    <div className="flex flex-col">
                                                        <span className="text-[11px] font-bold text-gray-900">{m.name}</span>
                                                        <span className="text-[9px] text-gray-400">Target Member Site</span>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </form>
        </AppLayout>
    );
}
