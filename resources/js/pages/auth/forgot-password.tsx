import { Form, Head, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import MarketingLayout from '@/layouts/marketing-layout';
import { login } from '@/routes';
import { email } from '@/routes/password';

const fieldClass =
    'h-11 rounded-none border-slate-200 bg-[#FAFAFB] px-4 text-sm text-slate-800 shadow-none transition-[border-color,box-shadow,background-color] focus-visible:border-caternet-blue focus-visible:ring-2 focus-visible:ring-caternet-blue/20 md:text-sm';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <MarketingLayout>
            <Head title="Forgot password — Caterflow" />

            <section className="border-b border-slate-200/80 bg-gradient-to-b from-white via-[#FAFAFB] to-[#F2F3F5]">
                <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
                    <div className="mx-auto w-full max-w-[440px]">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-caternet-blue">Account recovery</p>
                        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-caternet-blue sm:text-[2.125rem]">
                            Forgot your password?
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                            Enter the email you use for Caterflow. We&apos;ll send a link to reset your password if an account exists.
                        </p>

                        <div className="mt-8 border border-slate-200/90 bg-white p-6 shadow-[0_6px_28px_-8px_rgba(0,46,88,0.11)] ring-1 ring-slate-900/[0.03] sm:p-8">
                            <div className="mb-2 flex items-center gap-2" aria-hidden>
                                <span className="h-px w-6 bg-caternet-red" />
                                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Reset link</span>
                            </div>

                            {status ? (
                                <div className="mb-5 border border-emerald-200/90 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-900">
                                    {status}
                                </div>
                            ) : null}

                            <Form {...email.form()} className="flex flex-col gap-5">
                                {({ processing, errors }) => (
                                    <>
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="email"
                                                className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
                                            >
                                                Email address
                                            </Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                name="email"
                                                autoComplete="email"
                                                autoFocus
                                                placeholder="you@company.com"
                                                className={fieldClass}
                                            />
                                            <InputError message={errors.email} />
                                        </div>

                                        <Button
                                            type="submit"
                                            className="h-11 w-full rounded-none bg-caternet-blue text-sm font-semibold text-white shadow-sm shadow-caternet-blue/15 transition-[background-color,box-shadow] hover:bg-[#002a4d] hover:shadow-md hover:shadow-caternet-blue/20"
                                            disabled={processing}
                                            data-test="email-password-reset-link-button"
                                        >
                                            {processing ? (
                                                <>
                                                    <Spinner />
                                                    <span>Sending link…</span>
                                                </>
                                            ) : (
                                                'Email reset link'
                                            )}
                                        </Button>
                                    </>
                                )}
                            </Form>
                        </div>

                        <p className="mt-8 text-center text-sm text-slate-600">
                            <TextLink
                                href={login()}
                                className="font-semibold text-caternet-blue underline-offset-4 hover:underline"
                            >
                                ← Back to log in
                            </TextLink>
                            <span className="text-slate-300"> · </span>
                            <Link href="/" className="font-semibold text-caternet-blue underline-offset-4 hover:underline">
                                Homepage
                            </Link>
                        </p>
                    </div>
                </div>
            </section>
        </MarketingLayout>
    );
}
