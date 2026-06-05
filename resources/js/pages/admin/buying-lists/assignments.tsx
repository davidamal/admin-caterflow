import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ChevronRight, ChevronDown, Save, Search, Users, Building2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type OrgNode = {
    id: number;
    name: string;
    depth: number;
    parent_id: number | null;
};

type Props = {
    abl: {
        id: number;
        name: string;
        assigned_organisation_ids: number[];
    };
    connection: {
        organisation_name: string;
        supplier_name: string;
    };
    organisations: OrgNode[];
};

export default function BuyingListsAssignments({ abl, connection, organisations }: Props) {
    const [search, setSearch] = useState('');
    const [collapsedIds, setCollapsedIds] = useState<number[]>([]);

    const { data, setData, put, processing } = useForm({
        assigned_organisation_ids: [...abl.assigned_organisation_ids],
    });

    const isOrgVisible = (org: OrgNode): boolean => {
        if (search.trim()) return true;
        let currentParentId = org.parent_id;
        while (currentParentId) {
            if (collapsedIds.includes(currentParentId)) return false;
            const parent = organisations.find(o => o.id === currentParentId);
            currentParentId = parent?.parent_id || null;
        }
        return true;
    };

    const filteredOrgs = useMemo(() => {
        const matching = !search.trim()
            ? organisations
            : organisations.filter(o => o.name.toLowerCase().includes(search.toLowerCase()));

        return matching.filter(isOrgVisible);
    }, [organisations, search, collapsedIds]);

    const toggleCollapse = (orgId: number, e: React.MouseEvent) => {
        e.stopPropagation();
        setCollapsedIds(prev =>
            prev.includes(orgId) ? prev.filter(id => id !== orgId) : [...prev, orgId]
        );
    };

    const getAllDescendants = (orgId: number): number[] => {
        let descendants: number[] = [];
        const children = organisations.filter(o => o.parent_id === orgId);
        for (const child of children) {
            descendants.push(child.id);
            descendants = [...descendants, ...getAllDescendants(child.id)];
        }
        return descendants;
    };

    const toggleOrg = (orgId: number) => {
        const descendants = getAllDescendants(orgId);
        const idsToToggle = [orgId, ...descendants];

        const current = [...data.assigned_organisation_ids];
        const isCurrentlySelected = current.includes(orgId);

        let next: number[];
        if (isCurrentlySelected) {
            // Remove parent and all its descendants
            next = current.filter(id => !idsToToggle.includes(id));
        } else {
            // Add parent and all its descendants
            next = Array.from(new Set([...current, ...idsToToggle]));
        }

        setData('assigned_organisation_ids', next);
    };

    const selectAll = () => {
        const allIds = organisations.map(o => o.id);
        const allSelected = allIds.every(id => data.assigned_organisation_ids.includes(id));
        if (allSelected) {
            setData('assigned_organisation_ids', []);
        } else {
            setData('assigned_organisation_ids', allIds);
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/admin/buying-lists/${abl.id}/assignments`);
    };

    const breadcrumbs: BreadcrumbItem[] = useMemo(() => [
        { title: 'Dashboard', href: dashboard.url() },
        { title: 'Buying Lists', href: '/admin/buying-lists' },
        { title: abl.name, href: `/admin/buying-lists/${abl.id}/edit` },
        { title: 'Assignments', href: '#' },
    ], [abl.id, abl.name]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Assign - ${abl.name}`} />

            <form onSubmit={submit} className="flex flex-col overflow-hidden" style={{ height: 'calc(100vh - 10rem)' }}>
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-4 shrink-0">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-lg font-bold text-gray-900 tracking-tight">Assign Organisations</h1>
                            <p className="text-[10px] text-gray-500 mt-1">
                                <span className="font-semibold text-gray-700">{abl.name}</span>
                                <span className="mx-1.5">•</span>
                                {connection.supplier_name} → {connection.organisation_name}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                            <Users className="size-3 inline mr-1" />
                            {data.assigned_organisation_ids.length} assigned
                        </span>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="bg-caternet-red hover:bg-[#a00c26] h-8 rounded-lg text-xs font-bold shadow-lg shadow-red-900/10"
                        >
                            <Save className="mr-1.5 size-3.5" />
                            {processing ? 'Saving...' : 'Save Assignments'}
                        </Button>
                    </div>
                </div>

                {/* Org Tree */}
                <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    {/* Search + Select All */}
                    <div className="p-3 border-b border-gray-100 bg-gray-50/30 flex items-center justify-between shrink-0">
                        <div className="relative max-w-sm flex-1">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-gray-400" />
                            <Input
                                placeholder="Search organisations..."
                                className="pl-8 h-7 text-[11px] rounded-lg border-gray-200"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-[10px] font-bold uppercase text-gray-500 hover:text-caternet-red ml-2" onClick={selectAll}>
                            {organisations.every(o => data.assigned_organisation_ids.includes(o.id)) ? 'Deselect All' : 'Select All'}
                        </Button>
                    </div>

                    {/* Org List */}
                    <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
                        {filteredOrgs.length === 0 ? (
                            <div className="p-12 text-center text-xs text-gray-400 italic">No organisations found.</div>
                        ) : (
                            filteredOrgs.map((org) => {
                                const isSelected = data.assigned_organisation_ids.includes(org.id);
                                const indent = search.trim() ? 0 : org.depth;
                                const hasChildren = organisations.some(o => o.parent_id === org.id);
                                const isCollapsed = collapsedIds.includes(org.id);

                                return (
                                    <div
                                        key={org.id}
                                        className={`flex items-center gap-3 cursor-pointer transition-colors ${isSelected ? 'bg-indigo-50/40' : 'hover:bg-gray-50/50'} ${org.depth === 0 && !search.trim() ? 'border-t border-gray-100 first:border-t-0 bg-gray-50/20' : ''}`}
                                        style={{ paddingLeft: `${16 + indent * 20}px`, paddingRight: '16px', paddingTop: '12px', paddingBottom: '12px' }}
                                        onClick={() => toggleOrg(org.id)}
                                    >
                                        <div className="flex items-center gap-2 shrink-0">
                                            {hasChildren && !search.trim() && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-5 w-5 rounded-md hover:bg-gray-200"
                                                    onClick={(e) => toggleCollapse(org.id, e)}
                                                >
                                                    {isCollapsed ? (
                                                        <ChevronRight className="size-3 text-gray-400" />
                                                    ) : (
                                                        <ChevronDown className="size-3 text-gray-400" />
                                                    )}
                                                </Button>
                                            )}
                                            {!hasChildren && !search.trim() && <div className="w-5" />}

                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                readOnly
                                                className="size-4 shrink-0 rounded border-gray-300 accent-indigo-600 cursor-pointer"
                                            />
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {org.depth === 0 ? (
                                                <Building2 className="size-4 text-indigo-500" />
                                            ) : (
                                                <span className="text-gray-300 font-mono text-[14px]">
                                                    {' '.repeat(org.depth - 1)}└
                                                </span>
                                            )}
                                            <div className="flex flex-col">
                                                <span className={`text-[12px] leading-tight ${org.depth === 0 ? 'font-bold text-gray-900' : 'font-semibold text-gray-700'}`}>
                                                    {org.name}
                                                </span>
                                                {org.depth === 0 && (
                                                    <span className="text-[9px] text-indigo-600/60 uppercase font-bold tracking-tighter">Root Connection</span>
                                                )}
                                                {org.depth > 0 && hasChildren && (
                                                    <span className="text-[9px] text-gray-400 font-medium">Group</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </form>
        </AppLayout>
    );
}
