import { Link } from '@inertiajs/react';
import { Facebook, Twitter, Instagram, Linkedin, Phone } from 'lucide-react';
import React from 'react';
import AppLogo from '@/components/app-logo';
import { home, login, register as registerRoute } from '@/routes';

interface MarketingLayoutProps {
    children: React.ReactNode;
}

export default function MarketingLayout({ children }: MarketingLayoutProps) {
    return (
        <div className="flex min-h-screen flex-col font-sans text-slate-900 bg-white">
            {/* <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
                <div className="relative mx-auto flex h-16 max-w-7xl items-center px-5 sm:px-6 lg:h-[4.25rem] lg:px-8">
                    <Link href={home.url()} className="relative z-10 flex shrink-0 items-center py-2">
                        <AppLogo className="scale-110 origin-left lg:scale-125" />
                    </Link>

                    <nav
                        className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 md:flex md:items-center md:gap-8"
                        aria-label="Main"
                    >
                        <Link
                            href="/solutions"
                            className="text-[13px] font-medium leading-normal text-slate-600 transition-colors hover:text-caternet-blue"
                        >
                            Solutions
                        </Link>
                        <Link
                            href="/platform"
                            className="text-[13px] font-medium leading-normal text-slate-600 transition-colors hover:text-caternet-blue"
                        >
                            Platform
                        </Link>
                        <Link
                            href="/resources"
                            className="text-[13px] font-medium leading-normal text-slate-600 transition-colors hover:text-caternet-blue"
                        >
                            Insights
                        </Link>
                        <Link
                            href="/about-us"
                            className="text-[13px] font-medium leading-normal text-slate-600 transition-colors hover:text-caternet-blue"
                        >
                            About Us
                        </Link>
                        <Link
                            href="/contact-us"
                            className="text-[13px] font-medium leading-normal text-slate-600 transition-colors hover:text-caternet-blue"
                        >
                            Contact Us
                        </Link>
                    </nav>

                    <div className="relative z-10 ml-auto flex flex-wrap items-center justify-end gap-2 sm:gap-3.5">
                        <Link
                            href={login.url()}
                            className="hidden h-10 items-center justify-center rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 sm:inline-flex lg:px-4"
                        >
                            Log in
                        </Link>
                        <Link
                            href={registerRoute.url()}
                            className="hidden h-10 items-center justify-center rounded-md border border-caternet-blue/30 bg-caternet-blue/5 px-3 text-sm font-semibold text-caternet-blue transition-colors hover:bg-caternet-blue/10 sm:inline-flex lg:px-4"
                        >
                            Register
                        </Link>
                        <Link
                            href="/contact-us"
                            className="inline-flex h-10 items-center justify-center rounded-md bg-caternet-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-[#002a4d] lg:px-5"
                        >
                            Request a demo
                        </Link>
                    </div>
                </div>
            </header> */}

            <main className="flex-1">{children}</main>

            {/* <footer className="relative overflow-hidden bg-[#1B1B1D] text-white">
                <div className="mx-auto max-w-7xl border-t border-white/10 px-5 pb-6 pt-11 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-4">
                        <div className="space-y-6">
                            <Link href={home.url()} className="group flex items-center gap-2">
                                <div className="flex items-center">
                                    <span className="text-xl font-extrabold tracking-normal text-white">
                                        Cater<span className="text-caternet-red">Flow</span>
                                    </span>
                                </div>
                            </Link>
                            <p className="max-w-xs text-sm font-medium leading-relaxed text-slate-400">
                                Supplier portal and back-of-house solutions for hospitality teams.
                            </p>
                            <div className="flex gap-3">
                                {[
                                    { icon: Facebook, label: 'Facebook' },
                                    { icon: Twitter, label: 'Twitter' },
                                    { icon: Instagram, label: 'Instagram' },
                                    { icon: Linkedin, label: 'LinkedIn' },
                                ].map((s, i) => (
                                    <a
                                        key={i}
                                        href="#"
                                        className="group flex size-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white"
                                    >
                                        <s.icon className="size-[18px]" />
                                        <span className="sr-only">{s.label}</span>
                                    </a>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Platform</h3>
                            <ul className="space-y-3">
                                <li>
                                    <Link href="/platform" className="text-sm font-medium text-slate-300 transition-colors hover:text-white">
                                        Core Features
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/platform" className="text-sm font-medium text-slate-300 transition-colors hover:text-white">
                                        Procurement
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/platform" className="text-sm font-medium text-slate-300 transition-colors hover:text-white">
                                        Inventory Control
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/platform" className="text-sm font-medium text-slate-300 transition-colors hover:text-white">
                                        Recipe Manager
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Resources</h3>
                            <ul className="space-y-3">
                                <li>
                                    <Link href="/solutions" className="text-sm font-medium text-slate-300 transition-colors hover:text-white">
                                        Expert Solutions
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/resources" className="text-sm font-medium text-slate-300 transition-colors hover:text-white">
                                        Knowledge Hub
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/about-us" className="text-sm font-medium text-slate-300 transition-colors hover:text-white">
                                        Our Mission
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/contact-us" className="text-sm font-medium text-slate-300 transition-colors hover:text-white">
                                        Get in Touch
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-3">
                                <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Stay updated</h3>
                                <form className="flex flex-col gap-2 sm:flex-row">
                                    <input
                                        type="email"
                                        placeholder="your@email.com"
                                        className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#252528] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-white/20 focus:outline-none focus:ring-1 focus:ring-white/20"
                                    />
                                    <button
                                        type="submit"
                                        className="rounded-lg bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#1B1B1D] transition-colors hover:bg-slate-100"
                                    >
                                        Join
                                    </button>
                                </form>
                            </div>
                            <div className="flex items-center gap-4 rounded border border-white/10 bg-[#252528] p-4">
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#2d2d31]">
                                    <Phone className="size-5 text-slate-300" strokeWidth={1.75} />
                                </div>
                                <div>
                                    <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Support line</p>
                                    <p className="text-sm font-semibold text-slate-100">+44 (0) 1273 648040</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-11 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-6 md:flex-row md:items-start">
                        <p className="text-center text-xs text-slate-500 md:text-left">
                            © {new Date().getFullYear()} Caterflow. Managed back-of-house solutions.
                        </p>
                    </div>
                </div>
            </footer> */}
        </div>
    );
}
