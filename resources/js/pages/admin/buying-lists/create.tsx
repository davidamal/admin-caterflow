import { Head, Link, useForm } from '@inertiajs/react';
import { ChevronLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type ConnectionOption = {
    id: number;
    label: string;
};

type Props = {
    connections: ConnectionOption[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard.url() },
    { title: 'Buying Lists', href: '/admin/buying-lists' },
    { title: 'Create', href: '#' },
];

export default function BuyingListsCreate({ connections }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        connection_id: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/buying-lists');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Buying List" />

            <div className="max-w-3xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                <form onSubmit={submit} className="space-y-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div>
                                <h1 className="text-lg font-bold text-gray-900 tracking-tight">New Buying List</h1>
                                <p className="text-[10px] text-gray-500 mt-1">Create a new list for your suppliers.</p>
                            </div>
                        </div>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="bg-caternet-red hover:bg-[#a00c26] h-8 rounded-lg text-xs font-bold"
                        >
                            <Save className="mr-1.5 size-3.5" />
                            {processing ? 'Creating...' : 'Create List'}
                        </Button>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="connection_id" className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Supplier Connection</Label>
                            <select
                                id="connection_id"
                                value={data.connection_id}
                                onChange={(e) => setData('connection_id', e.target.value)}
                                className="w-full h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-900 focus:border-caternet-red focus:ring-1 focus:ring-caternet-red"
                            >
                                <option value="">Select a connection...</option>
                                {connections.map((c) => (
                                    <option key={c.id} value={c.id}>{c.label}</option>
                                ))}
                            </select>
                            {errors.connection_id && <p className="text-[10px] text-red-600">{errors.connection_id}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="name" className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">List Name</Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="e.g. Primary Schools Core List"
                                className="h-9 text-xs"
                            />
                            {errors.name && <p className="text-[10px] text-red-600">{errors.name}</p>}
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                        <Button type="button" variant="outline" className="h-9 rounded-lg text-xs" asChild>
                            <Link href="/admin/buying-lists">Cancel</Link>
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="bg-caternet-red hover:bg-[#a00c26] h-9 rounded-lg text-xs font-bold flex-1"
                        >
                            <Save className="mr-1.5 size-3.5" />
                            {processing ? 'Creating...' : 'Create & Curate Products'}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout >
    );
}
