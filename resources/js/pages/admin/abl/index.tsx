import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ChevronLeft, Plus, ListFilter, Trash2, Pencil, CheckCircle, ShieldAlert } from 'lucide-react';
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type ABLRow = {
    id: number;
    name: string;
    is_active: boolean;
    product_count: number;
};

type Props = {
    connection: {
        id: number;
        organisation_name: string;
        supplier_name: string;
    };
    abls: ABLRow[];
};

export default function ABLIndex({ connection, abls }: Props) {
    const page = usePage<{ flash?: { success?: string } }>();
    const flash = page.props.flash;
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard.url() },
        { title: 'Connections', href: '/admin/connections' },
        { title: connection.organisation_name, href: `/admin/connections/${connection.id}` },
        { title: 'Approved Buying Lists', href: `/admin/connections/${connection.id}/abl` },
    ];

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/admin/connections/${connection.id}/abl`, {
            onSuccess: () => {
                setIsCreateModalOpen(false);
                reset();
            }
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`ABLs - ${connection.organisation_name}`} />

            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-4">
                        {/* <Link href={`/admin/connections/${connection.id}`}>
                            <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg border-gray-200">
                                <ChevronLeft className="size-4" />
                            </Button>
                        </Link> */}
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Approved Buying Lists (ABL)</h1>
                            <p className="text-xs text-gray-500 mt-1">Curate specific product subsets for {connection.organisation_name}.</p>
                        </div>
                    </div>
                    <Button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-caternet-red hover:bg-[#a00c26] h-9 rounded-lg text-xs font-bold"
                    >
                        <Plus className="mr-1.5 size-3.5" />
                        Create New ABL
                    </Button>
                </div>

                {flash?.success && (
                    <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 flex items-center gap-3 text-sm text-emerald-700">
                        <CheckCircle className="size-4 text-emerald-500" />
                        {flash.success}
                    </div>
                )}

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {abls.length === 0 ? (
                        <div className="md:col-span-2 lg:col-span-3 bg-white border-2 border-dashed border-gray-100 rounded-2xl p-12 text-center">
                            <ListFilter className="size-12 text-gray-100 mx-auto mb-4" />
                            <p className="text-sm text-gray-400 italic">No ABLs created yet. Start by creating a list to filter products.</p>
                        </div>
                    ) : (
                        abls.map((abl) => (
                            <div key={abl.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow relative overflow-hidden group">
                                {!abl.is_active && (
                                    <div className="absolute top-0 right-0 px-3 py-1 bg-gray-100 text-[10px] font-bold text-gray-400 rounded-bl-lg">
                                        INACTIVE
                                    </div>
                                )}
                                <div className="flex items-start justify-between">
                                    <div className="p-3 rounded-xl bg-red-50 text-caternet-red">
                                        <ListFilter className="size-6" />
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" asChild>
                                            <Link href={`/admin/abl/${abl.id}/edit`}>
                                                <Pencil className="size-4 text-gray-400" />
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <h3 className="font-bold text-gray-900">{abl.name}</h3>
                                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
                                        <ShieldAlert className="size-3 text-amber-500" />
                                        {abl.product_count} Products included
                                    </p>
                                </div>
                                <div className="mt-6">
                                    <Button variant="outline" className="w-full h-8 rounded-lg text-[10px] font-bold uppercase tracking-tight" asChild>
                                        <Link href={`/admin/abl/${abl.id}/edit`}>
                                            Manage Products
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <form onSubmit={submit}>
                        <DialogHeader>
                            <DialogTitle>New Approved Buying List</DialogTitle>
                            <DialogDescription>
                                Create a named subset of products for this connection.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name">ABL Name</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g. Primary Schools Core List"
                                />
                                {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing} className="bg-caternet-red">
                                Create List
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
