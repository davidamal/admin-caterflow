import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ChefHat, ChevronLeft, ChevronRight, ClipboardCheck, Flag, Handshake, Star, TrendingUp, Users } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import MarketingLayout from '@/layouts/marketing-layout';
function SectionHeading({
    eyebrow,
    title,
    description,
    dark,
    align = 'center',
}: {
    eyebrow?: string;
    title: React.ReactNode;
    description?: string;
    dark?: boolean;
    align?: 'center' | 'left';
}) {
    const isLeft = align === 'left';
    
    return (
        <div className={`max-w-3xl space-y-4 ${isLeft ? '' : 'mx-auto text-center'}`}>
            {eyebrow ? (
                <p
                    className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${dark ? 'text-white/50' : 'text-slate-500'}`}
                >
                    {eyebrow}
                </p>
            ) : null}
            <h2 className={`font-serif text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[2.75rem] lg:leading-[1.12] ${dark ? 'text-white' : 'text-caternet-blue'}`}>
                {title}
            </h2>
            {description ? (
                <p className={`text-lg leading-relaxed ${dark ? 'text-white/70' : 'text-slate-600'} ${isLeft ? 'max-w-xl' : 'mx-auto max-w-2xl'}`}>
                    {description}
                </p>
            ) : null}
        </div>
    );
}

type Testimonial = {
    quote: string;
    author: string;
    role: string;
    avatar: string;
};

function TestimonialReviewCard({ t }: { t: Testimonial }) {
    return (
        <article className="relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-200/85 bg-white shadow-[0_6px_28px_-8px_rgba(0,46,88,0.11)] ring-1 ring-slate-900/[0.03] transition-shadow duration-300 hover:shadow-[0_12px_36px_-12px_rgba(0,46,88,0.14)]">
            <div className="absolute left-0 top-0 h-full w-1 bg-caternet-blue/85" aria-hidden />
            <div className="flex flex-1 flex-col p-6 sm:p-6">
                <p className="font-serif text-[1.0625rem] leading-[1.62] text-slate-800 sm:text-[1.125rem]">{t.quote}</p>
                <footer className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
                    <img
                        src={t.avatar}
                        alt=""
                        className="size-11 shrink-0 rounded-full object-cover shadow-sm ring-2 ring-slate-100/90"
                    />
                    <div className="min-w-0">
                        <cite className="not-italic text-sm font-semibold tracking-tight text-caternet-blue">{t.author}</cite>
                        <p className="mt-0.5 text-[13px] leading-snug text-slate-500">{t.role}</p>
                    </div>
                </footer>
            </div>
        </article>
    );
}

function TestimonialsCarousel({ items }: { items: Testimonial[] }) {
    const [page, setPage] = useState(0);
    const [paused, setPaused] = useState(false);
    const len = items.length;
    const pageCount = Math.max(1, Math.ceil(len / 2));

    useEffect(() => {
        if (pageCount <= 1 || paused) {
            return;
        }
        const id = window.setInterval(() => {
            setPage((p) => (p + 1) % pageCount);
        }, 8000);
        return () => window.clearInterval(id);
    }, [pageCount, paused]);

    const go = (delta: number) => {
        setPage((p) => (p + delta + pageCount) % pageCount);
    };

    return (
        <div
            className="relative mx-auto mt-10 max-w-6xl lg:mt-12"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <div className="overflow-hidden px-0 sm:px-1" aria-roledescription="carousel">
                <div
                    className="flex will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ transform: `translate3d(-${page * 100}%,0,0)` }}
                >
                    {Array.from({ length: pageCount }, (_, p) => {
                        const a = items[p * 2];
                        const b = items[p * 2 + 1];
                        return (
                            <div
                                key={p}
                                className="grid w-full min-w-full shrink-0 grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 md:items-stretch"
                                aria-hidden={p !== page}
                                role="group"
                                aria-roledescription="slide"
                                aria-label={`Reviews ${p * 2 + 1}${b ? ` and ${p * 2 + 2}` : ''} of ${len}`}
                            >
                                {b ? (
                                    <>
                                        <TestimonialReviewCard t={a} />
                                        <TestimonialReviewCard t={b} />
                                    </>
                                ) : (
                                    <div className="md:col-span-2 md:flex md:justify-center">
                                        <div className="w-full md:max-w-lg">
                                            <TestimonialReviewCard t={a} />
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="mt-7 flex justify-center">
                <div className="flex items-center gap-3 sm:gap-4">
                    <button
                        type="button"
                        onClick={() => go(-1)}
                        className="flex size-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-sm transition-[border-color,background-color,color] hover:border-slate-400 hover:bg-slate-50"
                        aria-label="Previous reviews"
                    >
                        <ChevronLeft className="size-5" strokeWidth={2} />
                    </button>
                    <div className="flex items-center gap-1.5 px-2" role="group" aria-label="Review pages">
                        {Array.from({ length: pageCount }, (_, i) => (
                            <button
                                key={i}
                                type="button"
                                aria-current={i === page ? true : undefined}
                                onClick={() => setPage(i)}
                                className={`h-2 rounded-full transition-[width,background-color] duration-300 ${i === page ? 'w-8 bg-caternet-blue' : 'w-2 bg-slate-300 hover:bg-slate-400'}`}
                                aria-label={`Go to page ${i + 1} of ${pageCount}`}
                            />
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={() => go(1)}
                        className="flex size-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-sm transition-[border-color,background-color,color] hover:border-slate-400 hover:bg-slate-50"
                        aria-label="Next reviews"
                    >
                        <ChevronRight className="size-5" strokeWidth={2} />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Welcome() {
    return (
        <MarketingLayout>
            <Head title="Caterflow - Streamlined Catering Operations" />

            {/* Hero */}
            <section className="border-b border-slate-200/80 bg-gradient-to-b from-white via-[#FAFAFB] to-[#F2F3F5]">
                <div className="mx-auto max-w-7xl px-5 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-10 lg:px-8 lg:pb-20 lg:pt-12">
                    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-10 xl:gap-14">
                        <div className="max-w-xl lg:max-w-[min(100%,34rem)] xl:max-w-none">
                            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-caternet-blue">
                                Catering operations platform
                            </p>
                            <div className="space-y-5 sm:space-y-6">
                                <h1 className="font-serif text-[2rem] font-semibold leading-[1.07] tracking-tight text-caternet-blue text-balance sm:text-[2.35rem] sm:leading-[1.05] lg:text-[2.65rem] lg:leading-[1.04] xl:text-[2.875rem]">
                                    Catering operations that run with clarity, control, and pace.
                                </h1>
                                <p className="max-w-lg text-base leading-[1.65] text-slate-600 sm:text-[1.0625rem] sm:leading-[1.7]">
                                    Unify procurement, recipes, and inventory so your back of house supports an exceptional front
                                    of house—without spreadsheet fatigue.
                                </p>
                            </div>

                            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                                <Link
                                    href="/contact-us"
                                    className="inline-flex h-12 items-center justify-center rounded-none bg-caternet-blue px-8 text-sm font-semibold text-white shadow-md shadow-caternet-blue/20 transition-[background-color,box-shadow] hover:bg-[#002a4d] hover:shadow-lg hover:shadow-caternet-blue/25"
                                >
                                    Request a demo
                                </Link>
                                <Link
                                    href="/platform"
                                    className="inline-flex h-12 items-center justify-center rounded-none border border-slate-300/90 bg-white/80 px-8 text-sm font-semibold text-slate-800 backdrop-blur-sm transition-[border-color,background-color] hover:border-slate-400 hover:bg-white"
                                >
                                    Explore the platform
                                </Link>
                            </div>

                            <div className="mt-7 rounded-2xl border border-slate-200/80 bg-white/60 px-4 py-4 backdrop-blur-sm sm:mt-8 sm:px-5 sm:py-5">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                    <div className="flex items-center gap-0.5" aria-hidden>
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star key={i} className="size-[17px] fill-amber-400 text-amber-400" strokeWidth={0} />
                                        ))}
                                    </div>
                                    <span className="text-sm font-medium text-slate-600">Rated by operations teams</span>
                                </div>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                                        SOC2-ready workflows
                                    </span>
                                    <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                                        Hospitality-first
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="w-full lg:justify-self-end">
                            <div className="relative overflow-hidden rounded-[28px] bg-slate-200 shadow-[0_24px_56px_-20px_rgba(0,46,88,0.22)] ring-1 ring-slate-300/60">
                                <img
                                    src="/catering_operation_hero_1774534357339.png"
                                    alt="Professional catering kitchen and service operations"
                                    className="aspect-[4/3] w-full object-cover object-center"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#001f3d] via-caternet-blue/88 to-transparent px-7 pb-6 pt-24 sm:px-8 sm:pb-7 sm:pt-28">
                                    <p className="max-w-md font-sans text-[0.9375rem] font-medium leading-snug tracking-tight text-white/95 sm:text-base">
                                        One system for spend, recipes, and visibility—built for multi-site scale.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Logo strip */}
            <section className="border-b border-slate-200/80 bg-white py-10">
                <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
                    <p className="mb-7 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Trusted by operators across campuses, venues, and contract catering
                    </p>
                    <div className="relative overflow-hidden">
                        <div className="flex w-[200%] animate-marquee items-center opacity-80">
                            {[0, 1].map((dup) => (
                                <div key={dup} className="flex min-w-[50%] items-center justify-around gap-10 px-4 md:gap-16">
                                    {[1, 2, 3, 4, 5, 6].map((num) => (
                                        <img
                                            key={`${dup}-${num}`}
                                            src={`/assets/images/${num}.webp`}
                                            alt=""
                                            className="h-8 w-auto object-contain grayscale transition-[filter] duration-300 hover:grayscale-0 md:h-9"
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Dark feature grid */}
            <section className="bg-[#1B1B1D] py-16 lg:py-20">
                <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
                    <SectionHeading
                        dark
                        eyebrow="Why Caterflow"
                        title={<>Built for complexity. Designed to feel simple.</>}
                        description="Visibility, control, efficiency, and a single source of truth—so your team stops reconciling and starts deciding."
                    />

                    <div className="mt-10 grid gap-5 sm:gap-6 md:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-6">
                        {usps.map((usp, i) => (
                            <article
                                key={i}
                                className="group relative flex flex-col rounded-2xl border border-white/[0.09] bg-[#232326] p-6 shadow-[0_1px_0_0_rgba(255,255,255,0.06)_inset,0_24px_48px_-28px_rgba(0,0,0,0.65)] transition-[border-color,transform,box-shadow] duration-300 before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px before:rounded-t-2xl before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent hover:border-white/[0.14] lg:hover:-translate-y-0.5 lg:hover:shadow-[0_1px_0_0_rgba(255,255,255,0.08)_inset,0_32px_56px_-28px_rgba(0,0,0,0.75)] sm:p-7"
                            >
                                <div className="relative mb-5 flex size-12 items-center justify-center rounded-xl bg-caternet-blue/[0.22] text-blue-100 ring-1 ring-white/10 transition-[background-color,ring-color] duration-300 group-hover:bg-caternet-blue/30 group-hover:ring-white/15">
                                    {usp.icon}
                                </div>
                                <h3 className="font-serif text-xl font-semibold tracking-tight text-white">{usp.title}</h3>
                                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-slate-400">{usp.desc}</p>
                                <Link
                                    href="/platform"
                                    className="group/link mt-6 inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition-colors hover:text-white"
                                >
                                    <span className="border-b border-white/20 pb-px transition-[border-color] group-hover/link:border-caternet-red">
                                        Learn more
                                    </span>
                                    <ArrowRight className="size-4 shrink-0 text-caternet-red transition-transform group-hover/link:translate-x-0.5" />
                                </Link>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* Stats + narrative */}
            <section className="bg-white py-16 lg:py-20">
                <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-2 lg:gap-14 xl:gap-16 lg:items-center">
                        <div className="space-y-6">
                            <SectionHeading
                                align="left"
                                eyebrow="Proof in numbers"
                                title={<>Scale and scrutiny, without the noise.</>}
                                description="From procurement through to recipe engineering, teams use Caterflow to tighten margins, reduce waste, and keep every site aligned."
                            />
                            <Link
                                href="/resources"
                                className="group inline-flex items-center gap-2 border-b border-caternet-blue/30 pb-0.5 text-sm font-semibold text-caternet-blue transition-[border-color] hover:border-caternet-blue"
                            >
                                Read success stories
                                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                        </div>

                        <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_28px_56px_-28px_rgba(0,46,88,0.18)] ring-1 ring-slate-900/[0.04]">
                            <div className="grid sm:grid-cols-2 sm:divide-x sm:divide-slate-200/80">
                                <div className="relative p-6 lg:p-8">
                                    <div className="mb-4 flex items-center gap-2">
                                        <span className="h-px w-6 bg-caternet-red" aria-hidden />
                                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                            Footprint
                                        </p>
                                    </div>
                                    <p className="font-serif text-4xl font-semibold tabular-nums tracking-tight text-caternet-blue sm:text-5xl">
                                        500+
                                    </p>
                                    <p className="mt-3 max-w-[14rem] text-[15px] leading-snug text-slate-600">
                                        Sites supported globally
                                    </p>
                                </div>
                                <div className="relative border-t border-slate-200/80 p-6 sm:border-t-0 lg:p-8">
                                    <div className="mb-4 flex items-center gap-2">
                                        <span className="h-px w-6 bg-caternet-blue/70" aria-hidden />
                                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                            Volume
                                        </p>
                                    </div>
                                    <p className="font-serif text-4xl font-semibold tabular-nums tracking-tight text-caternet-blue sm:text-5xl">
                                        £2B+
                                    </p>
                                    <p className="mt-3 max-w-[14rem] text-[15px] leading-snug text-slate-600">
                                        Spend under management
                                    </p>
                                </div>
                            </div>
                            <div className="border-t border-slate-200/80 bg-gradient-to-br from-caternet-blue to-[#002a4d] px-6 py-7 text-white sm:px-8 sm:py-8 lg:px-8">
                                <p className="font-serif text-xl font-semibold leading-snug text-balance sm:text-2xl">
                                    “We eliminated hundreds of manual hours every month.”
                                </p>
                                <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-blue-100/85">
                                    Partners see faster closes, cleaner data, and happier kitchen leads.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Platform capabilities */}
            <section className="bg-[#F8F9FA] py-16 lg:py-20">
                <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
                    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-10 xl:gap-14">
                        <div className="order-2 lg:order-1">
                            <div className="relative overflow-hidden rounded-[28px] bg-white shadow-[0_28px_56px_-28px_rgba(0,46,88,0.16)] ring-1 ring-slate-200/90">
                                <img
                                    src="/catering_operation_hero_1774534357339.png"
                                    alt="Chef using technology in a professional catering kitchen"
                                    className="aspect-[5/4] w-full object-cover object-center"
                                />
                            </div>
                        </div>
                        <div className="order-1 flex flex-col justify-center lg:order-2 lg:max-w-xl lg:justify-self-end xl:max-w-none xl:pr-4">
                            <div className="space-y-5">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-caternet-blue">
                                    Platform
                                </p>
                                <h2 className="font-serif text-[2rem] font-bold leading-[1.1] tracking-tight text-caternet-blue text-balance sm:text-4xl lg:text-[2.65rem] lg:leading-[1.08]">
                                    Procurement, inventory, and recipes in one place.
                                </h2>
                                <p className="max-w-lg text-lg leading-[1.65] text-slate-600">
                                    Give finance, culinary, and operations the same picture—so decisions are fast, compliant,
                                    and consistent.
                                </p>
                            </div>

                            <ul className="mt-8 max-w-lg divide-y divide-slate-200/90 border-t border-slate-200/90">
                                {highlightFeatures.map((f, i) => (
                                    <li key={i} className="flex gap-4 py-5">
                                        <div
                                            className="mt-2 size-2 shrink-0 rounded-full bg-caternet-red shadow-[0_0_0_3px_rgba(194,15,47,0.12)]"
                                            aria-hidden
                                        />
                                        <div className="min-w-0">
                                            <p className="font-semibold text-caternet-blue">{f.title}</p>
                                            <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600">{f.desc}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-8">
                                <Link
                                    href="/platform"
                                    className="inline-flex h-11 items-center justify-center rounded-md bg-caternet-blue px-8 text-sm font-semibold text-white transition-colors hover:bg-[#002a4d]"
                                >
                                    View all capabilities
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Values grid */}
            <section className="border-t border-slate-200/80 bg-[#F8F9FA] py-16 lg:py-20">
                <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-3xl space-y-4 text-center">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-caternet-blue">Our approach</p>
                        <h2 className="font-serif text-4xl font-semibold tracking-tight text-caternet-blue text-balance sm:text-[2.75rem] sm:leading-[1.12]">
                            People, community, and measurable impact.
                        </h2>
                        <p className="text-lg leading-relaxed text-slate-600">
                            We work alongside hospitality operators—not as a vendor alone, but as a long-term partner.
                        </p>
                    </div>

                    <div className="mt-10 grid gap-6 md:grid-cols-2 lg:mt-12 xl:grid-cols-3 xl:gap-7">
                        {whyItems.map((item, i) => (
                            <article
                                key={i}
                                className="group flex h-full flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_20px_-4px_rgba(0,46,88,0.07)] transition-[box-shadow,transform,border-color] duration-300 sm:p-7 lg:hover:-translate-y-1 lg:hover:border-slate-300/95 lg:hover:shadow-[0_24px_48px_-20px_rgba(0,46,88,0.14)]"
                            >
                                <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-caternet-blue/[0.08] to-slate-50 text-caternet-blue ring-1 ring-slate-200/80 transition-[background,box-shadow,ring-color] duration-300 group-hover:from-caternet-blue/[0.11] group-hover:ring-caternet-blue/20 [&_svg]:size-6">
                                    {item.icon}
                                </div>
                                <h3 className="font-serif text-xl font-semibold tracking-tight text-caternet-blue capitalize">
                                    {item.title}
                                </h3>
                                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-slate-600">{item.desc}</p>
                                <Link
                                    href="/about-us"
                                    className="group/link mt-6 inline-flex items-center gap-2 self-start text-sm font-medium text-caternet-blue"
                                >
                                    <span className="border-b border-caternet-blue/25 pb-px transition-[border-color] group-hover/link:border-caternet-blue">
                                        About us
                                    </span>
                                    <ArrowRight className="size-4 shrink-0 transition-transform group-hover/link:translate-x-0.5" />
                                </Link>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="border-t border-slate-200/80 bg-[#F5F6F8] py-16 lg:py-20">
                <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-3xl space-y-4 text-center">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-caternet-blue">Case studies</p>
                        <h2 className="font-serif text-4xl font-semibold tracking-tight text-caternet-blue text-balance sm:text-[2.75rem] sm:leading-[1.12]">
                            What our partners say.
                        </h2>
                        <p className="text-base text-slate-600">
                            Voices from operators who run Caterflow across their kitchens every day.
                        </p>
                    </div>

                    <TestimonialsCarousel items={testimonials} />
                </div>
            </section>

            {/* Final CTA */}
            <section className="pb-12 pt-3 lg:pb-16 lg:pt-16">
                <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
                    <div className="rounded-2xl bg-[#1B1B1D] px-5 py-9 text-center sm:px-7 sm:py-10 lg:px-10 lg:py-12">
                        <h2 className="mx-auto max-w-3xl font-serif text-3xl font-semibold leading-[1.1] tracking-tight text-white text-balance sm:text-4xl lg:text-[2.5rem]">
                            Ready to run your kitchens with the discipline your brand deserves?
                        </h2>
                        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
                            Brief us on your sites and workflows—we’ll show you how Caterflow fits your operation.
                        </p>
                        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                            <Link
                                href="/contact-us"
                                className="inline-flex h-10 min-w-[180px] items-center justify-center rounded-md bg-white px-6 text-sm font-semibold text-caternet-blue transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                            >
                                Schedule a consultation
                            </Link>
                            <Link
                                href="/platform"
                                className="inline-flex h-10 min-w-[180px] items-center justify-center rounded-md border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                            >
                                Platform overview
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </MarketingLayout>
    );
}

const usps = [
    {
        title: 'Visibility',
        desc: 'Real-time visibility results in better-informed decisions.',
        icon: (
            <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
        ),
    },
    {
        title: 'Control',
        desc: 'Choose our cloud-based platform to ensure regulatory compliance.',
        icon: (
            <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
            </svg>
        ),
    },
    {
        title: 'Efficiency',
        desc: 'Reduce manual processing and waste, save time and energy.',
        icon: (
            <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
        ),
    },
    {
        title: 'Simplicity',
        desc: 'A single platform for all your business information, and for your community.',
        icon: (
            <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
        ),
    },
];

const highlightFeatures = [
    { title: 'Procurement', desc: 'Unlock your potential with our catering procurement solutions.' },
    { title: 'Inventory control', desc: 'Experience the power of full inventory control across locations.' },
    { title: 'Recipe engineering', desc: 'Unleash your culinary creativity with our recipe engineering tool.' },
];

const whyItems = [
    {
        title: 'Our people',
        icon: <Users className="size-5" />,
        desc: 'Honesty, approachability, and empathy are at the heart of our hospitality-first team culture.',
    },
    {
        title: 'Client community',
        icon: <Handshake className="size-5" />,
        desc: 'As hospitality operators, we cultivate a client community dedicated to sharing insight and best practices.',
    },
    {
        title: 'Business impact',
        icon: <TrendingUp className="size-5" />,
        desc: 'Our hospitality expertise allows us to push you towards proactive solutions, empowering you to grow your business.',
    },
    {
        title: 'Trusted advisor',
        icon: <ClipboardCheck className="size-5" />,
        desc: 'We are committed to continuous improvement. We stand as your advisor, anticipating and fulfilling your needs.',
    },
    {
        title: 'Digital first',
        icon: <ChefHat className="size-5" />,
        desc: 'The best kitchens are digital. We bridge the gap between technology and culinary excellence.',
    },
    {
        title: 'Global scale',
        icon: <Flag className="size-5" />,
        desc: 'Scale your operations across multiple sites and countries with localized data and global visibility.',
    },
];

const testimonials = [
    {
        quote: 'The Caterflow team is incredibly dedicated. Ongoing improvements made it the only choice for our business. They demonstrate a true commitment to excellence.',
        author: 'Chris Hall',
        role: "Catering Manager, King's College School",
        avatar: 'https://ui-avatars.com/api/?name=Chris+Hall&background=003764&color=fff',
    },
    {
        quote: 'Transforming our procurement process with Caterflow has saved us hundreds of manual hours every month. It\'s the backbone of our kitchen operations.',
        author: 'Sarah Jenkins',
        role: 'Executive Chef, Heritage Hospitality',
        avatar: 'https://ui-avatars.com/api/?name=Sarah+Jenkins&background=C20F2F&color=fff',
    },
    {
        quote: 'Real-time stock visibility and recipe management have improved our margins by over 12%. I can\'t imagine running without it.',
        author: 'David Miller',
        role: 'Operations Director, Central Caterers',
        avatar: 'https://ui-avatars.com/api/?name=David+Miller&background=00A651&color=fff',
    },
    {
        quote: "Their team's artistic flair and strategic approach resulted in remarkable campaigns—a reliable creative partner for our digital transformation.",
        author: 'John Peter',
        role: 'CEO and Co-founder of ABC Company',
        avatar: 'https://ui-avatars.com/api/?name=John+Peter&background=003764&color=fff',
    },
    {
        quote: 'Caterflow has revolutionized how we track waste. Our sustainability goals are now achievable with the data we get from the platform.',
        author: 'Emma Watson',
        role: 'Sustainability Lead, EcoKitchen',
        avatar: 'https://ui-avatars.com/api/?name=Emma+Watson&background=C20F2F&color=fff',
    },
];
