import AdminBusinessController from '@/actions/App/Http/Controllers/AdminBusinessController';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, BookOpenText, Building2, GitBranch, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

type OrganisationDetail = Record<string, string | number | boolean | null>;

type UserRow = {
    id: number;
    first_name: string | null;
    last_name: string | null;
    name: string;
    email: string;
    username: string | null;
    mobile_user: boolean;
    locked: boolean;
    email_verified_at: string | null;
    created_at: string | null;
    updated_at: string | null;
    organisation_id: number | null;
    pa_authoriser_id: number | null;
};

type ChildUnitRow = {
    id: number;
    name: string;
    type: string | null;
    parent_id: number | null;
    is_archived: boolean;
    depth: number;
    join_date: string | null;
};

type RecipeRow = {
    id: number;
    name: string | null;
    menu_name: string | null;
    organisation_name: string | null;
    is_published: boolean;
    created_at: string | null;
};

type PaginatedRecipes = {
    data: RecipeRow[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

type TabId = 'organisation' | 'users' | 'child_units' | 'recipes';

const ORG_SECTIONS: { title: string; keys: string[] }[] = [
    {
        title: 'Overview',
        keys: [
            'id',
            'name',
            'type',
            'parent_id',
            'is_archived',
            'org_id_number',
            'registration_number',
            'till_unit_id',
            'global_location_number',
            'global_prefix',
            'local_prefix',
            'login_suffix',
        ],
    },
    {
        title: 'Tax',
        keys: ['vat_registered', 'vat_number'],
    },
    {
        title: 'Contact',
        keys: ['email', 'web_address', 'office_number', 'fax_number'],
    },
    {
        title: 'Registered address',
        keys: ['address_line_1', 'address_line_2', 'town_city', 'county', 'postcode', 'country'],
    },
    {
        title: 'Delivery',
        keys: [
            'delivery_address_same',
            'delivery_address_line_1',
            'delivery_address_line_2',
            'delivery_town_city',
            'delivery_county',
            'delivery_postcode',
            'delivery_country',
        ],
    },
    {
        title: 'Billing',
        keys: [
            'billing_address_same',
            'billing_address_line_1',
            'billing_address_line_2',
            'billing_town_city',
            'billing_county',
            'billing_postcode',
            'billing_country',
        ],
    },
    {
        title: 'Record',
        keys: ['created_at', 'updated_at'],
    },
];

function humanLabel(key: string): string {
    return key
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
}

function formatCell(value: string | number | boolean | null | undefined): string {
    if (value === null || value === undefined || value === '') {
        return '—';
    }
    if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
    }
    if (typeof value === 'number') {
        return String(value);
    }
    if (typeof value === 'string' && value.includes('T') && /\d{4}-\d{2}-\d{2}/.test(value)) {
        const d = new Date(value);
        if (!Number.isNaN(d.getTime())) {
            return d.toLocaleString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        }
    }
    return value;
}

type Props = {
    organisation: OrganisationDetail;
    users: UserRow[];
    childUnits: ChildUnitRow[];
    recipes: PaginatedRecipes;
    activeTab?: string;
};

export default function AdminBusinessShow({ organisation, users, childUnits, recipes, activeTab }: Props) {
    const initialTab: TabId =
        activeTab === 'users' || activeTab === 'child_units' || activeTab === 'recipes'
            ? activeTab
            : 'organisation';
    const tab = initialTab;

    const orgName = typeof organisation.name === 'string' ? organisation.name : 'Business';

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard.url() },
        { title: 'Business', href: AdminBusinessController.index.url() },
        { title: orgName, href: AdminBusinessController.show.url(organisation.id as number) },
    ];

    const tabs: { id: TabId; label: string; icon: typeof Building2 }[] = [
        { id: 'organisation', label: 'Organisation', icon: Building2 },
        { id: 'users', label: `Users (${users.length})`, icon: Users },
        { id: 'child_units', label: `Child units (${childUnits.length})`, icon: GitBranch },
        { id: 'recipes', label: `Recipes (${recipes.total})`, icon: BookOpenText },
    ];

    const tabUrl = (tabId: TabId, recipesPage?: number) =>
        AdminBusinessController.show.url(organisation.id as number, {
            query: {
                tab: tabId,
                recipes_page: recipesPage,
            },
        });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={orgName} />

            <div className="space-y-4">
                {/* <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-sm border-gray-300 text-xs"
                        asChild
                    >
                        <Link href={AdminBusinessController.index.url()} className="inline-flex items-center gap-1">
                            <ArrowLeft className="size-3.5" />
                            Back to list
                        </Link>
                    </Button>
                </div> */}

                <div className="rounded border border-gray-200 bg-white">
                    <div className="border-b border-gray-200 px-4 py-4">
                        <h1 className="text-lg font-semibold text-caternet-red">{orgName}</h1>
                        <p className="mt-1 text-xs text-gray-600">
                            Top-level organisation details and linked buyer users.
                        </p>
                    </div>

                    <div className="border-b border-gray-200 px-4">
                        <nav className="-mb-px flex gap-1" aria-label="Tabs">
                            {tabs.map(({ id, label, icon: Icon }) => (
                                <Link
                                    key={id}
                                    href={tabUrl(id)}
                                    className={cn(
                                        'inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors',
                                        tab === id
                                            ? 'border-caternet-red text-caternet-red'
                                            : 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900',
                                    )}
                                >
                                    <Icon className="size-3.5" />
                                    {label}
                                </Link>
                            ))}
                        </nav>
                    </div>

                    <div className="p-4">
                        {tab === 'organisation' ? (
                            <div className="space-y-8">
                                {ORG_SECTIONS.map((section) => {
                                    const rows = section.keys.map((key) => ({
                                        key,
                                        value: (key in organisation ? organisation[key] : null) as
                                            | string
                                            | number
                                            | boolean
                                            | null
                                            | undefined,
                                    }));

                                    return (
                                        <section key={section.title}>
                                            <h2 className="mb-3 border-b border-gray-100 pb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                {section.title}
                                            </h2>
                                            <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                                                {rows.map(({ key, value }) => (
                                                    <div key={key} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                                                        <dt className="shrink-0 text-xs font-medium text-gray-500 sm:w-40">
                                                            {humanLabel(key)}
                                                        </dt>
                                                        <dd className="min-w-0 text-xs text-gray-900">
                                                            {formatCell(value)}
                                                        </dd>
                                                    </div>
                                                ))}
                                            </dl>
                                        </section>
                                    );
                                })}
                            </div>
                        ) : tab === 'users' ? (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[720px] text-left">
                                    <thead>
                                        <tr className="border-b border-gray-200 bg-gray-50">
                                            <th className="px-3 py-2 text-xs font-semibold text-gray-700">Name</th>
                                            <th className="px-3 py-2 text-xs font-semibold text-gray-700">Email</th>
                                            <th className="px-3 py-2 text-xs font-semibold text-gray-700">Username</th>
                                            <th className="px-3 py-2 text-xs font-semibold text-gray-700">Verified</th>
                                            <th className="px-3 py-2 text-xs font-semibold text-gray-700">Locked</th>
                                            <th className="px-3 py-2 text-xs font-semibold text-gray-700">Mobile</th>
                                            <th className="px-3 py-2 text-xs font-semibold text-gray-700">Joined</th>
                                            <th className="px-3 py-2 text-xs font-semibold text-gray-700">PA authoriser</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.length === 0 ? (
                                            <tr>
                                                <td colSpan={8} className="px-3 py-8 text-center text-sm text-gray-500">
                                                    No users linked to this organisation.
                                                </td>
                                            </tr>
                                        ) : (
                                            users.map((u) => (
                                                <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50">
                                                    <td className="px-3 py-2 text-xs font-medium text-gray-900">{u.name}</td>
                                                    <td className="px-3 py-2 text-xs text-gray-900">{u.email}</td>
                                                    <td className="px-3 py-2 text-xs text-gray-900">
                                                        {u.username ?? '—'}
                                                    </td>
                                                    <td className="px-3 py-2 text-xs">
                                                        {u.email_verified_at ? (
                                                            <span className="font-medium text-green-700">Yes</span>
                                                        ) : (
                                                            <span className="text-gray-400">No</span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2 text-xs">
                                                        {u.locked ? (
                                                            <span className="font-medium text-amber-700">Yes</span>
                                                        ) : (
                                                            <span className="text-gray-400">No</span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2 text-xs">
                                                        {u.mobile_user ? (
                                                            <span className="text-gray-900">Yes</span>
                                                        ) : (
                                                            <span className="text-gray-400">No</span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2 text-xs text-gray-900">
                                                        {formatCell(u.created_at)}
                                                    </td>
                                                    <td className="px-3 py-2 text-xs text-gray-900">
                                                        {u.pa_authoriser_id != null ? u.pa_authoriser_id : '—'}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        ) : tab === 'child_units' ? (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[640px] text-left">
                                    <thead>
                                        <tr className="border-b border-gray-200 bg-gray-50">
                                            <th className="px-3 py-2 text-xs font-semibold text-gray-700">Name</th>
                                            <th className="px-3 py-2 text-xs font-semibold text-gray-700">Type</th>
                                            <th className="px-3 py-2 text-xs font-semibold text-gray-700">Status</th>
                                            <th className="px-3 py-2 text-xs font-semibold text-gray-700">Parent ID</th>
                                            <th className="px-3 py-2 text-xs font-semibold text-gray-700">Join date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {childUnits.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-3 py-8 text-center text-sm text-gray-500">
                                                    No child units found for this organisation.
                                                </td>
                                            </tr>
                                        ) : (
                                            childUnits.map((unit) => (
                                                <tr key={unit.id} className="border-b border-gray-100 hover:bg-gray-50">
                                                    <td className="px-3 py-2 text-xs font-medium text-gray-900">
                                                        <span
                                                            className="inline-block"
                                                            style={{ paddingLeft: `${Math.max(unit.depth - 1, 0) * 14}px` }}
                                                        >
                                                            {unit.name}
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-2 text-xs text-gray-900">
                                                        {formatCell(unit.type)}
                                                    </td>
                                                    <td className="px-3 py-2 text-xs">
                                                        {unit.is_archived ? (
                                                            <span className="font-medium text-amber-700">Archived</span>
                                                        ) : (
                                                            <span className="text-green-700">Active</span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2 text-xs text-gray-900">
                                                        {formatCell(unit.parent_id)}
                                                    </td>
                                                    <td className="px-3 py-2 text-xs text-gray-900">
                                                        {formatCell(unit.join_date)}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[720px] text-left">
                                        <thead>
                                            <tr className="border-b border-gray-200 bg-gray-50">
                                                <th className="px-3 py-2 text-xs font-semibold text-gray-700">Name</th>
                                                <th className="px-3 py-2 text-xs font-semibold text-gray-700">
                                                    Menu name
                                                </th>
                                                <th className="px-3 py-2 text-xs font-semibold text-gray-700">
                                                    Organisation
                                                </th>
                                                <th className="px-3 py-2 text-xs font-semibold text-gray-700">Status</th>
                                                <th className="px-3 py-2 text-xs font-semibold text-gray-700">
                                                    Created
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {recipes.data.length === 0 ? (
                                                <tr>
                                                    <td colSpan={5} className="px-3 py-8 text-center text-sm text-gray-500">
                                                        No recipes linked to this organisation or its child units.
                                                    </td>
                                                </tr>
                                            ) : (
                                                recipes.data.map((recipe) => (
                                                    <tr
                                                        key={recipe.id}
                                                        className="border-b border-gray-100 hover:bg-gray-50"
                                                    >
                                                        <td className="px-3 py-2 text-xs font-medium text-gray-900">
                                                            {formatCell(recipe.name)}
                                                        </td>
                                                        <td className="px-3 py-2 text-xs text-gray-900">
                                                            {formatCell(recipe.menu_name)}
                                                        </td>
                                                        <td className="px-3 py-2 text-xs text-gray-900">
                                                            {formatCell(recipe.organisation_name)}
                                                        </td>
                                                        <td className="px-3 py-2 text-xs">
                                                            {recipe.is_published ? (
                                                                <span className="text-green-700">Published</span>
                                                            ) : (
                                                                <span className="text-gray-500">Draft</span>
                                                            )}
                                                        </td>
                                                        <td className="px-3 py-2 text-xs text-gray-900">
                                                            {formatCell(recipe.created_at)}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {recipes.last_page > 1 ? (
                                    <div className="flex items-center justify-between gap-3 text-xs text-gray-600">
                                        <span>
                                            Showing {recipes.from ?? 0}-{recipes.to ?? 0} of {recipes.total}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-7 rounded-sm px-2 text-xs"
                                                disabled={recipes.current_page <= 1}
                                                asChild
                                            >
                                                <Link href={tabUrl('recipes', recipes.current_page - 1)}>Previous</Link>
                                            </Button>
                                            <span>
                                                Page {recipes.current_page} of {recipes.last_page}
                                            </span>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-7 rounded-sm px-2 text-xs"
                                                disabled={recipes.current_page >= recipes.last_page}
                                                asChild
                                            >
                                                <Link href={tabUrl('recipes', recipes.current_page + 1)}>Next</Link>
                                            </Button>
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
