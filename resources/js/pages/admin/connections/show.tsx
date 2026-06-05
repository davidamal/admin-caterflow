import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronLeft, FileText, FileCheck, ShieldCheck, AlertCircle, Calendar, Package } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

type ContractRow = {
    id: number;
    name: string;
    start_date: string | null;
    end_date: string | null;
    status: boolean;
    product_count: number;
};

type Props = {
    connection: {
        id: number;
        supplier_name: string;
        organisation_name: string;
        transmission_method: string;
        status: boolean;
    };
    contracts: ContractRow[];
};

export default function AdminConnectionShow({ connection, contracts }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Supplier Connections', href: '/admin/connections' },
        { title: `${connection.supplier_name} - ${connection.organisation_name}`, href: `/admin/connections/${connection.id}` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Connection" />

            <div className="space-y-6">
                {/* Header Section */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-4">
                        {/* <Link href="/admin/connections">
                            <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg border-gray-200">
                                <ChevronLeft className="size-4" />
                            </Button>
                        </Link> */}
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                                {connection.supplier_name} <span className="text-gray-400 mx-2">→</span> {connection.organisation_name}
                            </h1>
                            <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                                <span className="flex items-center gap-1">
                                    <ShieldCheck className={`size-3 ${connection.status ? 'text-green-500' : 'text-gray-300'}`} />
                                    {connection.status ? 'Connection Active' : 'Connection Inactive'}
                                </span>
                                <span className="text-gray-200">|</span>
                                <span className="font-bold text-gray-700 bg-gray-50 px-2 py-0.5 rounded">
                                    {connection.transmission_method}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" asChild className="h-9 rounded-lg text-xs font-bold border-caternet-red text-caternet-red hover:bg-red-50">
                            <Link href="/admin/buying-lists">
                                <FileCheck className="mr-1.5 size-4" />
                                Buying Lists
                            </Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild className="h-9 rounded-lg text-xs font-bold">
                            <Link href={`/admin/connections/${connection.id}/edit`}>
                                Edit Settings
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Contracts List */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-50 bg-gray-50/30 flex items-center justify-between">
                                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                    <FileText className="size-4 text-caternet-red" />
                                    Active Pricing Contracts
                                </h3>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-white border border-gray-100 px-2 py-0.5 rounded shadow-sm">
                                    {contracts.length} Total
                                </span>
                            </div>

                            <div className="divide-y divide-gray-50">
                                {contracts.length === 0 ? (
                                    <div className="p-12 text-center">
                                        <p className="text-sm text-gray-500 italic">No contracts found for this connection.</p>
                                    </div>
                                ) : (
                                    contracts.map((contract) => (
                                        <div key={contract.id} className="p-6 hover:bg-gray-50/50 transition-colors">
                                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="font-bold text-gray-900">{contract.name}</h4>
                                                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-tight ${contract.status ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                                                            {contract.status ? 'Live' : 'Paused'}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-4 mt-1 text-[11px] text-gray-500">
                                                        <span className="flex items-center gap-1">
                                                            <Calendar className="size-3" />
                                                            {contract.start_date || 'N/A'} - {contract.end_date || 'Open'}
                                                        </span>
                                                        <span className="flex items-center gap-1 font-semibold text-gray-700">
                                                            <Package className="size-3" />
                                                            {contract.product_count} Products
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar / Info */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
                            <div className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4">
                                <AlertCircle className="size-4 text-blue-500" />
                                Admin Note
                            </div>
                            <p className="text-xs text-gray-500 leading-relaxed">
                                This page provides a read-only view of the pricing contracts established between this supplier and customer. Suppliers manage specific product pricing directly through their portal.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
