import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Plus, RefreshCw, Users, ShieldCheck, Link2, Trash2, AlertCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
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

type ConnectionRow = {
    id: number;
    supplier_name: string;
    organisation_name: string;
    transmission_method: string;
    status: boolean;
    contract_count: number;
};

type Props = {
    connections: ConnectionRow[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard.url() },
    { title: 'Admin', href: dashboard.url() },
    { title: 'Supplier Connections', href: '/admin/connections' },
];

export default function AdminConnectionsIndex({ connections }: Props) {
    const page = usePage<{ flash?: { success?: string } }>();
    const flash = page.props.flash;
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [connectionToDelete, setConnectionToDelete] = useState<number | null>(null);

    const confirmDelete = (id: number) => {
        setConnectionToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = () => {
        if (connectionToDelete) {
            router.delete(`/admin/connections/${connectionToDelete}`, {
                onSuccess: () => setIsDeleteModalOpen(false),
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Supplier Connections" />

            {flash?.success ? (
                <div className="mb-4 rounded border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-800">
                    {flash.success}
                </div>
            ) : null}

            <div className="rounded border border-gray-200 bg-white">
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100">
                    <div>
                        <h1 className="text-base font-semibold text-caternet-red">Supplier-Customer Connections</h1>
                        <p className="text-xs text-gray-500 mt-1">Manage the bridge between suppliers and customer organisations.</p>
                    </div>
                    <Button
                        size="sm"
                        className="h-8 rounded-sm bg-caternet-red text-xs text-white hover:bg-[#a00c26]"
                        asChild
                    >
                        <Link href="/admin/connections/create" className="inline-flex items-center gap-1">
                            <Plus className="size-3.5" />
                            Create New Connection
                        </Link>
                    </Button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-200 bg-gray-50">
                                <th className="px-4 py-3 text-xs font-semibold text-gray-700">Supplier</th>
                                <th className="px-4 py-3 text-xs font-semibold text-gray-700">Customer Organisation</th>
                                <th className="px-4 py-3 text-xs font-semibold text-gray-700">Transmission</th>
                                <th className="px-4 py-3 text-xs font-semibold text-gray-700">Contracts</th>
                                <th className="px-4 py-3 text-xs font-semibold text-gray-700">Status</th>
                                <th className="px-4 py-3 text-xs font-semibold text-caternet-blue text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {connections.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                                        No connections found. Link a supplier to a customer to get started.
                                    </td>
                                </tr>
                            ) : (
                                connections.map((row) => (
                                    <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50 group">
                                        <td className="px-4 py-3 text-xs font-semibold text-gray-900">
                                            <div className="flex items-center gap-2">
                                                <div className="size-2 rounded-full bg-caternet-red opacity-50" />
                                                {row.supplier_name}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-gray-900">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Users className="size-3 text-gray-400" />
                                                {row.organisation_name}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-xs">
                                            <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[10px] font-bold">
                                                {row.transmission_method}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-xs">
                                            <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                                                {row.contract_count} Active Contracts
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-xs">
                                            {row.status ? (
                                                <span className="font-semibold text-green-700 inline-flex items-center gap-1">
                                                    <ShieldCheck className="size-3" />
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="text-gray-400">Inactive</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-7 rounded-sm text-[10px] font-bold uppercase tracking-tight text-caternet-red hover:bg-red-50"
                                                    asChild
                                                >
                                                    <Link href={`/admin/connections/${row.id}/edit`}>
                                                        Edit
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-7 w-7 rounded-sm text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                    onClick={() => confirmDelete(row.id)}
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 rounded-sm text-[10px] font-bold uppercase tracking-tight"
                                                    asChild
                                                >
                                                    <Link href={`/admin/connections/${row.id}`}>
                                                        Manage
                                                    </Link>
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

            {/* Delete Confirmation Modal */}
            <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle className="text-red-600 flex items-center gap-2">
                            <AlertCircle className="size-5" />
                            Confirm Deletion
                        </DialogTitle>
                        <DialogDescription className="pt-2">
                            Are you sure you want to delete this business connection? This will break the link between the supplier and customer organisation, and all associated contracts will be inaccessible.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-4">
                        <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button 
                            variant="destructive" 
                            onClick={handleDelete}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Delete Connection
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
