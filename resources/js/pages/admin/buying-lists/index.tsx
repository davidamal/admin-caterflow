import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import { Plus, ListFilter, Trash2, Pencil, CheckCircle, Users, Search, Package } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type ABLRow = {
    id: number;
    name: string;
    is_active: boolean;
    product_count: number;
    assignment_count: number;
    connection_id: number;
    supplier_name: string;
    organisation_name: string;
};

type Props = {
    abls: ABLRow[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard.url() },
    { title: 'Buying Lists', href: '/admin/buying-lists' },
];

export default function BuyingListsIndex({ abls }: Props) {
    const page = usePage<{ flash?: { success?: string } }>();
    const flash = page.props.flash;
    const [search, setSearch] = useState('');
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const filtered = abls.filter(a =>
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.supplier_name.toLowerCase().includes(search.toLowerCase()) ||
        a.organisation_name.toLowerCase().includes(search.toLowerCase())
    );

    const handleDelete = () => {
        if (deleteId) {
            router.delete(`/admin/buying-lists/${deleteId}`, {
                onSuccess: () => setDeleteId(null),
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Buying Lists" />

            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                    <div>
                        <h1 className="text-lg font-bold text-gray-900 tracking-tight">Buying Lists</h1>
                        <p className="text-[10px] text-gray-400 font-medium mt-0.5">Manage curated product lists for your member sites</p>
                    </div>
                    <Button className="bg-caternet-red hover:bg-[#a00c26] h-8 rounded-lg text-xs font-bold" asChild>
                        <Link href="/admin/buying-lists/create">
                            <Plus className="mr-1.5 size-3.5" />
                            New Buying List
                        </Link>
                    </Button>
                </div>

                {flash?.success && (
                    <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 flex items-center gap-3 text-sm text-emerald-700">
                        <CheckCircle className="size-4 text-emerald-500" />
                        {flash.success}
                    </div>
                )}

                <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
                    {/* Search bar */}
                    <div className="p-4 border-b border-gray-100">
                        <div className="relative max-w-sm">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-gray-400" />
                            <Input
                                placeholder="Search lists, suppliers, or organisations..."
                                className="pl-8 h-8 text-[11px] rounded-lg border-gray-200"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/30">
                                    <th className="px-4 py-2.5 text-[9px] font-bold uppercase tracking-widest text-gray-400">List Name</th>
                                    <th className="px-4 py-2.5 text-[9px] font-bold uppercase tracking-widest text-gray-400">Supplier → Organisation</th>
                                    <th className="px-4 py-2.5 text-[9px] font-bold uppercase tracking-widest text-gray-400 text-center">Products</th>
                                    <th className="px-4 py-2.5 text-[9px] font-bold uppercase tracking-widest text-gray-400 text-center">Assigned To</th>
                                    <th className="px-4 py-2.5 text-[9px] font-bold uppercase tracking-widest text-gray-400 text-center">Status</th>
                                    <th className="px-4 py-2.5 text-[9px] font-bold uppercase tracking-widest text-gray-400 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="p-12 text-center">
                                            <ListFilter className="size-10 text-gray-200 mx-auto mb-3" />
                                            <p className="text-xs text-gray-400 italic">No buying lists found.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map((abl) => (
                                        <tr key={abl.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-4 py-3">
                                                <span className="text-[11px] font-bold text-gray-900">{abl.name}</span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="text-[10px] text-gray-500">{abl.supplier_name} → {abl.organisation_name}</span>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                                                    <Package className="size-3" />
                                                    {abl.product_count}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                                                    <Users className="size-3" />
                                                    {abl.assignment_count}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {abl.is_active ? (
                                                    <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Active</span>
                                                ) : (
                                                    <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Inactive</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] text-gray-500" asChild>
                                                        <Link href={`/admin/buying-lists/${abl.id}/edit`}>
                                                            <Pencil className="size-3 mr-1" /> Products
                                                        </Link>
                                                    </Button>
                                                    <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] text-blue-600" asChild>
                                                        <Link href={`/admin/buying-lists/${abl.id}/assignments`}>
                                                            <Users className="size-3 mr-1" /> Assign
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-7 px-2 text-[10px] text-red-400 hover:text-red-600"
                                                        onClick={() => setDeleteId(abl.id)}
                                                    >
                                                        <Trash2 className="size-3" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>Delete Buying List</DialogTitle>
                        <DialogDescription>
                            This will permanently delete this list and remove all organisation assignments. This cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
                        <Button type="button" className="bg-red-600 hover:bg-red-700" onClick={handleDelete}>Delete</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
