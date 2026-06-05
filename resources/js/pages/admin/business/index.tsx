import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Eye, Plus, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import AdminBusinessController from '@/actions/App/Http/Controllers/AdminBusinessController';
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

type OrganisationRow = {
    id: number;
    name: string;
    type: string;
    join_date: string | null;
};

type PaginatedOrganisations = {
    data: OrganisationRow[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

type Props = {
    organisations: PaginatedOrganisations;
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
    { title: 'Business', href: AdminBusinessController.index.url() },
];

const PER_PAGE_OPTIONS = [10, 15, 25, 50, 100];

function formatJoinDate(iso: string | null): string {
    if (!iso) {
        return '—';
    }
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) {
        return '—';
    }
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function AdminBusinessIndex({ organisations: orgData, filters }: Props) {
    const page = usePage<{ flash?: { success?: string } }>();
    const flash = page.props.flash;

    const [searchInput, setSearchInput] = useState(filters.search);

    const indexQuery = (extra: Record<string, string | number | undefined>) =>
        AdminBusinessController.index.url({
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

        return AdminBusinessController.index.url({
            query: {
                search: searchInput || undefined,
                sort,
                direction,
                per_page: filters.per_page,
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Business" />

            {flash?.success ? (
                <div className="mb-4 rounded border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-800">
                    {flash.success}
                </div>
            ) : null}

            <div className="rounded border border-gray-200 bg-white">
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-base font-semibold text-caternet-red">Business</h1>
                        <p className="mt-1 text-xs text-gray-600">
                            Top-level organisations. Child units are not listed here.
                        </p>
                    </div>
                    <Button
                        size="sm"
                        className="h-8 rounded-sm bg-caternet-red text-xs text-white hover:bg-[#a00c26]"
                        asChild
                    >
                        <Link href={AdminBusinessController.create.url()} className="inline-flex items-center gap-1">
                            <Plus className="size-3.5" />
                            Add business
                        </Link>
                    </Button>
                </div>

                <div className="flex flex-wrap items-center gap-4 border-t border-gray-200 px-4 py-3">
                    <div className="flex items-center gap-2">
                        <label className="text-xs font-medium">Search:</label>
                        <Input
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search by name, email, address, IDs…"
                            className="h-8 w-56 rounded-sm text-xs sm:w-72"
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
                        onClick={() => router.visit(AdminBusinessController.index.url())}
                    >
                        <RefreshCw className="mr-1 size-3" />
                        Refresh
                    </Button>
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                        <span>
                            Page {orgData.current_page} of {orgData.last_page} | Total records:{' '}
                            {orgData.total}
                        </span>
                        <div className="flex items-center gap-2">
                            <label>Items per page:</label>
                            <Select
                                value={filters.per_page.toString()}
                                onValueChange={(v) =>
                                    router.get(
                                        AdminBusinessController.index.url({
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
                                        href={buildSortUrl('type')}
                                        className={`inline-flex items-center gap-0.5 hover:text-caternet-red ${filters.sort === 'type' ? 'text-caternet-red' : ''}`}
                                    >
                                        Type
                                        {filters.sort === 'type' &&
                                            (filters.direction === 'asc' ? <span>↑</span> : <span>↓</span>)}
                                    </Link>
                                </th>
                                <th className="px-4 py-2 text-xs font-semibold text-gray-700">
                                    <Link
                                        href={buildSortUrl('join_date')}
                                        className={`inline-flex items-center gap-0.5 hover:text-caternet-red ${filters.sort === 'join_date' ? 'text-caternet-red' : ''}`}
                                    >
                                        Join date
                                        {filters.sort === 'join_date' &&
                                            (filters.direction === 'asc' ? <span>↑</span> : <span>↓</span>)}
                                    </Link>
                                </th>
                                <th className="px-4 py-2 text-xs font-semibold text-caternet-blue">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orgData.data.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-4 py-8 text-center text-sm text-gray-500">
                                        No top-level organisations found.
                                    </td>
                                </tr>
                            ) : (
                                orgData.data.map((row) => (
                                    <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50">
                                        <td className="px-4 py-2 text-xs font-semibold text-gray-900">
                                            {row.name}
                                        </td>
                                        <td className="px-4 py-2 text-xs text-gray-900">{row.type}</td>
                                        <td className="px-4 py-2 text-xs text-gray-900">
                                            {formatJoinDate(row.join_date)}
                                        </td>
                                        <td className="px-4 py-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-7 rounded-sm border-gray-300 px-2 text-xs"
                                                asChild
                                            >
                                                <Link
                                                    href={AdminBusinessController.show.url(row.id)}
                                                    className="inline-flex items-center gap-1"
                                                >
                                                    <Eye className="size-3.5" />
                                                    View
                                                </Link>
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {orgData.last_page > 1 && (
                    <div className="flex items-center justify-center gap-1 border-t border-gray-200 px-4 py-3">
                        <Link
                            href={orgData.current_page > 1 ? buildPageUrl(1) : '#'}
                            className={orgData.current_page <= 1 ? 'pointer-events-none opacity-50' : ''}
                        >
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7 rounded-sm"
                                disabled={orgData.current_page <= 1}
                            >
                                <ChevronLeft className="size-3" />
                            </Button>
                        </Link>
                        {Array.from({ length: Math.min(5, orgData.last_page) }, (_, i) => {
                            const pageNum =
                                orgData.current_page <= 3
                                    ? i + 1
                                    : Math.min(orgData.current_page - 2 + i, orgData.last_page);

                            return (
                                <Link key={pageNum} href={buildPageUrl(pageNum)}>
                                    <Button
                                        variant={orgData.current_page === pageNum ? 'default' : 'outline'}
                                        size="sm"
                                        className={`h-7 w-7 rounded-sm text-xs ${orgData.current_page === pageNum ? 'bg-caternet-red text-white' : ''}`}
                                    >
                                        {pageNum}
                                    </Button>
                                </Link>
                            );
                        })}
                        <Link
                            href={
                                orgData.current_page < orgData.last_page
                                    ? buildPageUrl(orgData.last_page)
                                    : '#'
                            }
                            className={
                                orgData.current_page >= orgData.last_page
                                    ? 'pointer-events-none opacity-50'
                                    : ''
                            }
                        >
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7 rounded-sm"
                                disabled={orgData.current_page >= orgData.last_page}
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
