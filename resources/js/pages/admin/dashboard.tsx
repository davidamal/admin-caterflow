import AdminProductController from '@/actions/App/Http/Controllers/AdminProductController';
import AdminSupplierController from '@/actions/App/Http/Controllers/AdminSupplierController';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { dashboard as dashboardRoute } from '@/routes';
import { edit as profileEdit } from '@/routes/profile';
import { Head, Link, usePage } from '@inertiajs/react';
import { LayoutGrid, Package, PackageCheck, PackageX, Users } from 'lucide-react';
import type { BreadcrumbItem, SharedPageProps } from '@/types';

type Stats = {
    products_total: number;
    products_active: number;
    products_inactive: number;
};

type AdminInfo = {
    name: string;
    email: string;
};

type Props = {
    stats: Stats;
    admin: AdminInfo;
};

export default function AdminDashboard({ stats, admin }: Props) {
    const { auth } = usePage<SharedPageProps>().props;
    const isSuperAdmin = auth.user?.role === 'super_admin';
    const isOrgAdmin = auth.user?.role === 'org_admin';

    const displayName = admin.name;

    const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: dashboardRoute.url() }];

    const cards = [
        {
            label: 'Total products',
            value: stats.products_total,
            icon: Package,
            tone: 'text-caternet-blue',
        },
        {
            label: 'Active',
            value: stats.products_active,
            icon: PackageCheck,
            tone: 'text-green-700',
        },
        {
            label: 'Inactive',
            value: stats.products_inactive,
            icon: PackageX,
            tone: 'text-slate-600',
        },
    ] as const;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="space-y-8">
                <div className="border-b border-gray-200 pb-6">
                    <div>
                        <div className="mb-1 flex items-center gap-2 text-sm font-medium text-slate-500">
                            <LayoutGrid className="size-4" />
                            Overview
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Welcome back, {displayName}</h1>
                        <p className="mt-1.5 text-sm text-slate-600">
                            View the product catalogue, profile, and security from here.
                        </p>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    {cards.map(({ label, value, icon: Icon, tone }) => (
                        <div
                            key={label}
                            className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm ring-1 ring-slate-900/[0.03]"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                                    <p className="mt-2 font-serif text-3xl font-semibold tabular-nums text-slate-900">{value}</p>
                                </div>
                                <div className={`rounded-lg bg-slate-50 p-2.5 ${tone}`}>
                                    <Icon className="size-6" strokeWidth={1.75} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="rounded-lg border border-gray-200 bg-[#fafafa] p-6">
                    <h2 className="text-sm font-semibold text-slate-800">Quick links</h2>
                    <ul className="mt-4 flex flex-wrap gap-3">
                        {isOrgAdmin && (
                            <li>
                                <Button variant="outline" size="sm" className="border-gray-300 text-slate-800" asChild>
                                    <Link href={AdminProductController.index.url()}>View all products</Link>
                                </Button>
                            </li>
                        )}
                        {isSuperAdmin && (
                            <li>
                                <Button variant="outline" size="sm" className="border-gray-300 text-slate-800" asChild>
                                    <Link href={AdminSupplierController.index.url()} className="inline-flex items-center gap-1.5">
                                        <Users className="size-3.5" />
                                        Suppliers
                                    </Link>
                                </Button>
                            </li>
                        )}
                        <li>
                            <Button variant="outline" size="sm" className="border-gray-300 text-slate-800" asChild>
                                <Link href={profileEdit.url()}>Profile settings</Link>
                            </Button>
                        </li>
                    </ul>
                </div>
            </div>
        </AppLayout>
    );
}
