import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import AdminSupplierController, { destroy } from '@/actions/App/Http/Controllers/AdminSupplierController';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

type SupplierRow = {
    id: number;
    name: string;
    email: string;
    company_name: string;
    phone: string;
    status: boolean;
};

type PaginatedSuppliers = {
    data: SupplierRow[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

type Props = {
    suppliers: PaginatedSuppliers;
    filters: {
        search: string;
        sort: string;
        direction: string;
        per_page: number;
    };
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard.url() },
    { title: 'Admin', href: dashboard.url() },
    { title: 'Supplier', href: dashboard.url() },
    { title: 'Supplier List', href: AdminSupplierController.index.url() },
];

const PER_PAGE_OPTIONS = [10, 15, 25, 50, 100];

export default function AdminSuppliersIndex({ suppliers: suppliersData, filters }: Props) {
    const page = usePage<{ flash?: { success?: string } }>();
    const flash = page.props.flash;

    const [searchInput, setSearchInput] = useState(filters.search);

    const indexQuery = (extra: Record<string, string | number | undefined>) =>
        AdminSupplierController.index.url({
            query: {
                search: searchInput || undefined,
                sort: filters.sort,
                direction: filters.direction,
                per_page: filters.per_page,
                ...extra,
            },
        });

    const applyFilters = () => {
        router.get(indexQuery({}));
    };

    const buildPageUrl = (pageNum: number) => indexQuery({ page: pageNum });

    const buildSortUrl = (sort: string) => {
        const direction =
            filters.sort === sort && filters.direction === 'asc' ? 'desc' : 'asc';

        return AdminSupplierController.index.url({
            query: {
                search: searchInput || undefined,
                sort,
                direction,
                per_page: filters.per_page,
            },
        });
    };

    const confirmDelete = (row: SupplierRow) => {
        const msg =
            'Delete this supplier? Any products linked to this supplier will be removed from the catalogue.';

        if (confirm(msg)) {
            router.delete(destroy.url(row.id));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Suppliers" />

            {flash?.success ? (
                <div className="mb-4 rounded border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-800">
                    {flash.success}
                </div>
            ) : null}

            <div className="rounded border border-gray-200 bg-white">
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-base font-semibold text-caternet-red">Suppliers</h1>
                    <Button
                        size="sm"
                        className="h-8 rounded-sm bg-caternet-red text-xs text-white hover:bg-[#a00c26]"
                        asChild
                    >
                        <Link href={AdminSupplierController.create.url()} className="inline-flex items-center gap-1">
                            <Plus className="size-3.5" />
                            Add supplier
                        </Link>
                    </Button>
                </div>

                <div className="flex flex-wrap items-center gap-4 border-t border-gray-200 px-4 py-3">
                    <div className="flex items-center gap-2">
                        <label className="text-xs font-medium">Search:</label>
                        <Input
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search suppliers…"
                            className="h-8 w-48 rounded-sm text-xs"
                            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                        />
                        <Button
                            size="sm"
                            className="h-8 rounded-sm bg-caternet-red text-xs text-white hover:bg-[#a00c26]"
                            onClick={applyFilters}
                        >
                            Search
                        </Button>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 px-4 py-2">
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-7 rounded-sm text-xs"
                        onClick={() => router.visit(AdminSupplierController.index.url())}
                    >
                        <RefreshCw className="mr-1 size-3" />
                        Refresh
                    </Button>
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                        <span>
                            Page {suppliersData.current_page} of {suppliersData.last_page} | Total Records:{' '}
                            {suppliersData.total}
                        </span>
                        <div className="flex items-center gap-2">
                            <label>Items per page:</label>
                            <Select
                                value={filters.per_page.toString()}
                                onValueChange={(v) =>
                                    router.get(
                                        AdminSupplierController.index.url({
                                            query: {
                                                ...filters,
                                                per_page: parseInt(v, 10),
                                            },
                                        }),
                                    )
                                }
                            >
                                <SelectTrigger className="h-7 w-16 rounded-sm text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-sm">
                                    {PER_PAGE_OPTIONS.map((n) => (
                                        <SelectItem key={n} value={n.toString()} className="text-xs">
                                            {n}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-200 bg-gray-50">
                                <th className="px-4 py-2 text-xs font-semibold text-gray-700">
                                    <Link
                                        href={buildSortUrl('name')}
                                        className={`inline-flex items-center gap-0.5 hover:text-caternet-red ${filters.sort === 'name' ? 'text-caternet-red' : ''}`}
                                    >
                                        Name
                                        {filters.sort === 'name' &&
                                            (filters.direction === 'asc' ? <span>↑</span> : <span>↓</span>)}
                                    </Link>
                                </th>
                                <th className="px-4 py-2 text-xs font-semibold text-gray-700">
                                    <Link
                                        href={buildSortUrl('email')}
                                        className={`inline-flex items-center gap-0.5 hover:text-caternet-red ${filters.sort === 'email' ? 'text-caternet-red' : ''}`}
                                    >
                                        Email
                                        {filters.sort === 'email' &&
                                            (filters.direction === 'asc' ? <span>↑</span> : <span>↓</span>)}
                                    </Link>
                                </th>
                                <th className="px-4 py-2 text-xs font-semibold text-gray-700">
                                    <Link
                                        href={buildSortUrl('company_name')}
                                        className={`inline-flex items-center gap-0.5 hover:text-caternet-red ${filters.sort === 'company_name' ? 'text-caternet-red' : ''}`}
                                    >
                                        Company
                                        {filters.sort === 'company_name' &&
                                            (filters.direction === 'asc' ? <span>↑</span> : <span>↓</span>)}
                                    </Link>
                                </th>
                                <th className="px-4 py-2 text-xs font-semibold text-gray-700">
                                    <Link
                                        href={buildSortUrl('phone')}
                                        className={`inline-flex items-center gap-0.5 hover:text-caternet-red ${filters.sort === 'phone' ? 'text-caternet-red' : ''}`}
                                    >
                                        Phone
                                        {filters.sort === 'phone' &&
                                            (filters.direction === 'asc' ? <span>↑</span> : <span>↓</span>)}
                                    </Link>
                                </th>
                                <th className="px-4 py-2 text-xs font-semibold text-gray-700">
                                    <Link
                                        href={buildSortUrl('status')}
                                        className={`inline-flex items-center gap-0.5 hover:text-caternet-red ${filters.sort === 'status' ? 'text-caternet-red' : ''}`}
                                    >
                                        Active
                                        {filters.sort === 'status' &&
                                            (filters.direction === 'asc' ? <span>↑</span> : <span>↓</span>)}
                                    </Link>
                                </th>
                                <th className="px-4 py-2 text-xs font-semibold text-caternet-blue">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {suppliersData.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                                        No suppliers found. Add one to get started.
                                    </td>
                                </tr>
                            ) : (
                                suppliersData.data.map((row) => (
                                    <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50">
                                        <td className="px-4 py-2 text-xs font-semibold text-gray-900">{row.name}</td>
                                        <td className="px-4 py-2 text-xs text-gray-900">{row.email}</td>
                                        <td className="px-4 py-2 text-xs text-gray-900">{row.company_name || '—'}</td>
                                        <td className="px-4 py-2 text-xs text-gray-900">{row.phone || '—'}</td>
                                        <td className="px-4 py-2 text-xs">
                                            {row.status ? (
                                                <span className="font-semibold text-green-700">Yes</span>
                                            ) : (
                                                <span className="text-gray-400">No</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-2">
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-8 w-8 shrink-0 rounded-sm border-gray-300 bg-white text-gray-900 hover:bg-gray-50"
                                                    asChild
                                                >
                                                    <Link
                                                        href={AdminSupplierController.edit.url(row.id)}
                                                        aria-label={`Edit ${row.name}`}
                                                    >
                                                        <Pencil className="size-3.5 stroke-[1.75]" />
                                                    </Link>
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-8 w-8 shrink-0 rounded-sm border-gray-300 bg-white text-red-600 hover:bg-red-50 hover:text-red-700"
                                                    aria-label={`Delete ${row.name}`}
                                                    onClick={() => confirmDelete(row)}
                                                >
                                                    <Trash2 className="size-3.5 stroke-[1.75]" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {suppliersData.last_page > 1 && (
                    <div className="flex items-center justify-center gap-1 border-t border-gray-200 px-4 py-3">
                        <Link
                            href={suppliersData.current_page > 1 ? buildPageUrl(1) : '#'}
                            className={suppliersData.current_page <= 1 ? 'pointer-events-none opacity-50' : ''}
                        >
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7 rounded-sm"
                                disabled={suppliersData.current_page <= 1}
                            >
                                <ChevronLeft className="size-3" />
                            </Button>
                        </Link>
                        {Array.from({ length: Math.min(5, suppliersData.last_page) }, (_, i) => {
                            const pageNum =
                                suppliersData.current_page <= 3
                                    ? i + 1
                                    : Math.min(suppliersData.current_page - 2 + i, suppliersData.last_page);

                            return (
                                <Link key={pageNum} href={buildPageUrl(pageNum)}>
                                    <Button
                                        variant={suppliersData.current_page === pageNum ? 'default' : 'outline'}
                                        size="sm"
                                        className={`h-7 w-7 rounded-sm text-xs ${suppliersData.current_page === pageNum ? 'bg-caternet-red text-white' : ''}`}
                                    >
                                        {pageNum}
                                    </Button>
                                </Link>
                            );
                        })}
                        <Link
                            href={
                                suppliersData.current_page < suppliersData.last_page
                                    ? buildPageUrl(suppliersData.last_page)
                                    : '#'
                            }
                            className={
                                suppliersData.current_page >= suppliersData.last_page
                                    ? 'pointer-events-none opacity-50'
                                    : ''
                            }
                        >
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7 rounded-sm"
                                disabled={suppliersData.current_page >= suppliersData.last_page}
                            >
                                <ChevronRight className="size-3" />
                            </Button>
                        </Link>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
