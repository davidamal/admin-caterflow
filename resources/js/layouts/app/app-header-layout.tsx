import { Head, Link, usePage } from '@inertiajs/react';
import { AppShell } from '@/components/app-shell';
import { TopNav } from '@/components/top-nav';
import { AppFooter } from '@/components/app-footer';
import type { AppLayoutProps, SharedPageProps } from '@/types';

export default function AppHeaderLayout({
    children,
    breadcrumbs = [],
    fullWidth = false,
}: AppLayoutProps) {
    const { branding } = usePage<SharedPageProps>().props;

    const favicon = branding?.favicon_image
        ? `/storage/${branding.favicon_image}?v=${branding.updated_at ? new Date(branding.updated_at).getTime() : 0}`
        : '/favicon.ico';

    return (
        <AppShell variant="header">
            <Head>
                <link rel="icon" type="image/x-icon" href={favicon} key="favicon-ico" />
                <link rel="icon" type="image/png" href={favicon} key="favicon-png" />
                <link rel="icon" type="image/svg+xml" href={favicon} key="favicon-svg" />
                <link rel="apple-touch-icon" href={favicon} key="apple-touch-icon" />
            </Head>
            <div className="flex min-h-screen w-full flex-col">
                <TopNav />
                <main className="flex-1 bg-[#f5f5f5] flex flex-col">
                    {breadcrumbs.length > 0 && (
                        <div className="border-b border-gray-200 bg-white px-4 py-2">
                            <nav className="flex items-center gap-1 text-xs text-gray-500">
                                {breadcrumbs.map((item, i) => (
                                    <span key={`${i}-${item.title}`}>
                                        {i > 0 && (
                                            <span className="mx-1">/</span>
                                        )}
                                        <Link
                                            href={item.href}
                                            className="text-caternet-red hover:underline"
                                        >
                                            {item.title}
                                        </Link>
                                    </span>
                                ))}
                            </nav>
                        </div>
                    )}
                    <div
                        className={`mx-auto w-full flex-1 py-4 ${fullWidth ? 'max-w-none px-4 sm:px-6 lg:px-8' : 'max-w-7xl px-4'}`}
                    >
                        {children}
                    </div>
                </main>
                <AppFooter />
            </div>
        </AppShell>
    );
}
