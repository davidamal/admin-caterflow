import { Link } from '@inertiajs/react';
import AppLogo from '@/components/app-logo';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col bg-[#f5f5f5]">
            <header className="flex h-12 items-center justify-between border-b border-gray-200 bg-caternet-blue px-4">
                <Link
                    href={home.url()}
                    className="flex items-center gap-2 text-sm font-medium text-white"
                >
                    <AppLogo />
                </Link>
            </header>

            <main className="flex flex-1 flex-col items-center justify-center px-4 py-8">
                <div className="w-full max-w-sm">
                    <div className="rounded border border-gray-200 bg-white px-6 py-6 shadow-sm">
                        <div className="mb-5 space-y-1">
                            <h1 className="text-base font-semibold text-gray-900">
                                {title}
                            </h1>
                            <p className="text-xs text-gray-500">
                                {description}
                            </p>
                        </div>
                        {children}
                    </div>
                </div>
            </main>

            <footer className="border-t border-gray-200 bg-white py-2 text-center text-xs text-gray-500">
                © Caterflow LTD {new Date().getFullYear()}
            </footer>
        </div>
    );
}
