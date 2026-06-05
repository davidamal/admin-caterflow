import { Link, usePage } from '@inertiajs/react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import AppLogo from '@/components/app-logo';
import AdminProductController from '@/actions/App/Http/Controllers/AdminProductController';
import AdminBusinessController from '@/actions/App/Http/Controllers/AdminBusinessController';
import AdminSupplierController from '@/actions/App/Http/Controllers/AdminSupplierController';
import { dashboard } from '@/routes';
import { edit as profileEdit } from '@/routes/profile';
import type { SharedPageProps } from '@/types';

export function TopNav() {
    const { auth } = usePage<SharedPageProps>().props;
    const isSuperAdmin = auth.user?.role === 'super_admin';
    const isOrgAdmin = auth.user?.role === 'org_admin';
    const getInitials = useInitials();

    return (
        <header className="flex h-11 items-center justify-between border-b border-[#002a4a] bg-caternet-blue px-4">
            <div className="flex items-center gap-3">
                <Link
                    href={profileEdit.url()}
                    className="flex items-center gap-2 text-sm font-medium text-white"
                >
                    <AppLogo />
                </Link>
            </div>

            <div className="flex items-center gap-2">
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 rounded-none border-0 px-3 text-xs font-normal text-white hover:bg-white/10 hover:text-white"
                    asChild
                >
                    <Link href={dashboard.url()}>Dashboard</Link>
                </Button>

                {isOrgAdmin && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 rounded-none border-0 px-3 text-xs font-normal text-white hover:bg-white/10 hover:text-white"
                        asChild
                    >
                        <Link href={AdminProductController.index.url()}>Products</Link>
                    </Button>
                )}

                {isSuperAdmin && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 rounded-none border-0 px-3 text-xs font-normal text-white hover:bg-white/10 hover:text-white"
                        asChild
                    >
                        <Link href={AdminSupplierController.index.url()}>Suppliers</Link>
                    </Button>
                )}

                {isOrgAdmin && (
                    <>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 rounded-none border-0 px-3 text-xs font-normal text-white hover:bg-white/10 hover:text-white"
                            asChild>
                            <Link href="/admin/connections">Connections</Link>
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 rounded-none border-0 px-3 text-xs font-normal text-white hover:bg-white/10 hover:text-white"
                            asChild>
                            <Link href="/admin/approvals">Approvals</Link>
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 rounded-none border-0 px-3 text-xs font-normal text-white hover:bg-white/10 hover:text-white"
                            asChild>
                            <Link href="/admin/buying-lists">Buying Lists</Link>
                        </Button>
                    </>
                )}

                {isSuperAdmin && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 rounded-none border-0 px-3 text-xs font-normal text-white hover:bg-white/10 hover:text-white"
                        asChild
                    >
                        <Link href={AdminBusinessController.index.url()}>Businesses</Link>
                    </Button>
                )}

                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 rounded-none border-0 px-3 text-xs font-normal text-white hover:bg-white/10 hover:text-white"
                    asChild
                >
                    <Link href={profileEdit.url()}>Settings</Link>
                </Button>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full border-0 text-white hover:bg-white/10"
                        >
                            <Avatar className="h-7 w-7 rounded-full bg-gray-500">
                                <AvatarFallback className="rounded-full bg-gray-500 text-xs text-white">
                                    {getInitials(auth.user?.name ?? 'U')}
                                </AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-48">
                        {auth.user ? <UserMenuContent user={auth.user} /> : null}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
