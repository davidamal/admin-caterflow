import { Head, Link, useForm } from '@inertiajs/react';
import { ChevronLeft, Save, Link2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type Option = { id: number; name: string };

type Props = {
    suppliers: Option[];
    organisations: Option[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard.url() },
    { title: 'Admin', href: dashboard.url() },
    { title: 'Connections', href: '/admin/connections' },
    { title: 'Create', href: '/admin/connections/create' },
];

export default function AdminConnectionsCreate({ suppliers, organisations }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        supplier_id: '',
        organisation_id: '',
        transmission_method: 'MANUAL',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/connections');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Connection" />

            <div className="mx-auto max-w-2xl space-y-6">
                <div className="flex items-center gap-4">

                    <h1 className="text-xl font-semibold text-gray-900">Link Supplier to Customer</h1>
                </div>

                <form onSubmit={submit} className="rounded border border-gray-200 bg-white p-6 shadow-sm space-y-6">
                    <div className="flex items-center gap-3 p-4 bg-blue-50/50 rounded border border-blue-100 text-blue-800 text-sm">
                        <Info className="size-5 text-blue-500 shrink-0" />
                        <p>Creating a connection allows this supplier to see the customer organization in their portal and manage specific pricing contracts for them.</p>
                    </div>

                    <div className="grid gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Select Supplier</label>
                            <Select onValueChange={(v) => setData('supplier_id', v)}>
                                <SelectTrigger className="w-full rounded-sm border-gray-200 h-10">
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
                            <Select onValueChange={(v) => setData('organisation_id', v)}>
                                <SelectTrigger className="w-full rounded-sm border-gray-200 h-10">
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
                            <Select defaultValue="MANUAL" onValueChange={(v) => setData('transmission_method', v)}>
                                <SelectTrigger className="w-full rounded-sm border-gray-200 h-10">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-sm">
                                    <SelectItem value="MANUAL">Manual (Email/Portal)</SelectItem>
                                    <SelectItem value="SFTP_XML">SFTP (XML Generation)</SelectItem>
                                    <SelectItem value="API">Direct API</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.transmission_method && <p className="text-xs text-red-600">{errors.transmission_method}</p>}
                        </div>
                    </div>

                    <div className="pt-6 border-t border-gray-100 flex justify-end">
                        <Button
                            type="submit"
                            disabled={processing}
                            className="h-10 rounded-sm bg-caternet-red text-sm font-medium text-white hover:bg-[#a00c26] px-8"
                        >
                            <Link2 className="mr-2 size-4" />
                            Link Account
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
