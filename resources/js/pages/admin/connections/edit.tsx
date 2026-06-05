import { Head, Link, useForm } from '@inertiajs/react';
import { ChevronLeft, Save, Link2, Info, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type Option = { id: number; name: string };

type Connection = {
    id: number;
    supplier_id: number;
    organisation_id: number;
    transmission_method: string;
    status: boolean;
};

type Props = {
    connection: Connection;
    suppliers: Option[];
    organisations: Option[];
    transmission_methods: string[];
};

export default function AdminConnectionsEdit({ connection, suppliers, organisations, transmission_methods }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard.url() },
        { title: 'Admin', href: dashboard.url() },
        { title: 'Connections', href: '/admin/connections' },
        { title: 'Edit', href: `/admin/connections/${connection.id}/edit` },
    ];

    const { data, setData, put, processing, errors } = useForm({
        supplier_id: connection.supplier_id.toString(),
        organisation_id: connection.organisation_id.toString(),
        transmission_method: connection.transmission_method,
        status: connection.status,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/admin/connections/${connection.id}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Connection" />

            <div className="mx-auto max-w-2xl space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/admin/connections">
                            <Button variant="outline" size="icon" className="h-8 w-8 rounded-sm">
                                <ChevronLeft className="size-4" />
                            </Button>
                        </Link>
                        <h1 className="text-xl font-semibold text-gray-900">Edit Supplier-Customer Link</h1>
                    </div>
                    
                    <Link href={`/admin/connections/${connection.id}`} method="delete" as="button" className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1.5 px-3 py-1.5 rounded hover:bg-red-50 transition-colors">
                        <Trash2 className="size-3.5" />
                        Delete Link
                    </Link>
                </div>

                <form onSubmit={submit} className="rounded border border-gray-200 bg-white p-6 shadow-sm space-y-6">
                    <div className="flex items-center gap-3 p-4 bg-gray-50 rounded border border-gray-100 text-gray-600 text-sm">
                        <Info className="size-5 text-gray-400 shrink-0" />
                        <p>Updating this connection will affect visibility and transmission logic for both the supplier and the customer.</p>
                    </div>

                    <div className="grid gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Select Supplier</label>
                            <Select value={data.supplier_id} onValueChange={(v) => setData('supplier_id', v)}>
                                <SelectTrigger className="w-full rounded-sm border-gray-200 h-10 bg-gray-50/50">
                                    <SelectValue placeholder="Choose a supplier..." />
                                </SelectTrigger>
                                <SelectContent className="rounded-sm">
                                    {suppliers.map((s) => (
                                        <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.supplier_id && <p className="text-xs text-red-600">{errors.supplier_id}</p>}
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Select Customer Organisation</label>
                            <Select value={data.organisation_id} onValueChange={(v) => setData('organisation_id', v)}>
                                <SelectTrigger className="w-full rounded-sm border-gray-200 h-10 bg-gray-50/50">
                                    <SelectValue placeholder="Choose an organisation..." />
                                </SelectTrigger>
                                <SelectContent className="rounded-sm">
                                    {organisations.map((o) => (
                                        <SelectItem key={o.id} value={o.id.toString()}>{o.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.organisation_id && <p className="text-xs text-red-600">{errors.organisation_id}</p>}
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Order Transmission Method</label>
                            <Select value={data.transmission_method} onValueChange={(v) => setData('transmission_method', v)}>
                                <SelectTrigger className="w-full rounded-sm border-gray-200 h-10">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-sm">
                                    {transmission_methods.map((m) => (
                                        <SelectItem key={m} value={m}>{m}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.transmission_method && <p className="text-xs text-red-600">{errors.transmission_method}</p>}
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-lg bg-gray-50 border border-gray-100">
                            <div>
                                <h4 className="text-sm font-bold text-gray-900">Active Status</h4>
                                <p className="text-xs text-gray-500">Enable or disable this entire relationship.</p>
                            </div>
                            <Checkbox 
                                checked={data.status} 
                                onCheckedChange={(v) => setData('status', !!v)} 
                            />
                        </div>
                    </div>

                    <div className="pt-6 border-t border-gray-100 flex justify-end">
                        <Button
                            type="submit"
                            disabled={processing}
                            className="h-10 rounded-sm bg-caternet-red text-sm font-medium text-white hover:bg-[#a00c26] px-8 shadow-sm"
                        >
                            <Save className="mr-2 size-4" />
                            Update Connection
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
