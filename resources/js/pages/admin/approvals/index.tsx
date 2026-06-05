import { Head, Link, usePage } from '@inertiajs/react';
import { ChevronRight, FileSpreadsheet, Clock, CheckCircle, AlertCircle, Eye } from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type UploadRow = {
    id: number;
    supplier_name: string;
    contract_name: string;
    organisation_name: string;
    filename: string;
    created_at: string;
};

type Props = {
    uploads: UploadRow[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard.url() },
    { title: 'Admin', href: dashboard.url() },
    { title: 'Pricing Approvals', href: '/admin/approvals' },
];

export default function ApprovalsIndex({ uploads }: Props) {
    const page = usePage<{ flash?: { success?: string } }>();
    const flash = page.props.flash;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pricing Approvals" />

            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 tracking-tight">Consortium Pricing Dashboard</h1>
                        <p className="text-xs text-gray-500 mt-1">Review and approve negotiated pricing batches from suppliers.</p>
                    </div>
                    <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-100">
                        <Clock className="size-4 text-amber-600" />
                        <span className="text-xs font-bold text-amber-700">{uploads.length} Pending Batches</span>
                    </div>
                </div>

                {flash?.success && (
                    <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 flex items-center gap-3 text-sm text-emerald-700 animate-in fade-in duration-300">
                        <CheckCircle className="size-4 text-emerald-500" />
                        {flash.success}
                    </div>
                )}

                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-gray-50 bg-gray-50/30">
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Supplier / Customer</th>
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Contract Batch</th>
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Filename</th>
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Uploaded At</th>
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {uploads.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center gap-2">
                                                <CheckCircle className="size-8 text-emerald-100" />
                                                <p className="text-sm text-gray-400 italic">No pending pricing batches. All current uploads are processed.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    uploads.map((upload) => (
                                        <tr key={upload.id} className="hover:bg-gray-50/50 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-gray-900">{upload.supplier_name}</span>
                                                    <span className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">
                                                        <ChevronRight className="size-2.5" />
                                                        {upload.organisation_name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="p-1.5 rounded bg-blue-50 text-blue-600">
                                                        <FileSpreadsheet className="size-3.5" />
                                                    </div>
                                                    <span className="text-sm text-gray-700 font-medium">{upload.contract_name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-xs text-gray-500 font-mono bg-gray-50 px-2 py-0.5 rounded border border-gray-100">
                                                    {upload.filename}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-xs text-gray-600">{upload.created_at}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-8 rounded-lg text-[10px] font-bold uppercase tracking-tight hover:bg-caternet-red hover:text-white hover:border-caternet-red transition-all"
                                                    asChild
                                                >
                                                    <Link href={`/admin/approvals/${upload.id}`}>
                                                        <Eye className="mr-1.5 size-3.5" />
                                                        Review Diff
                                                    </Link>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
