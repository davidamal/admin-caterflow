import { Form, Head, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import MarketingLayout from '@/layouts/marketing-layout';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import AppLogo from '@/components/app-logo';
import { home, login, register as registerRoute } from '@/routes';

const fieldClass =
    'h-11 rounded-none border-slate-200 bg-[#FAFAFB] px-4 text-sm text-slate-800 shadow-none transition-[border-color,box-shadow,background-color] focus-visible:border-caternet-blue focus-visible:ring-2 focus-visible:ring-caternet-blue/20 md:text-sm';

type Props = {
    status?: string;
    error?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

export default function Login({ status, error, canResetPassword, canRegister }: Props) {
    return (
        <MarketingLayout>
            <Head title="Log in — Caterflow" />

            <section className="border-b border-slate-200/80 bg-gradient-to-b from-white via-[#FAFAFB] to-[#F2F3F5] h-screen flex items-center">
                <div className="mx-auto w-full px-5 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
                    <div className="mx-auto w-full max-w-[440px]">
                        <Link href={home.url()} className="relative z-10 flex shrink-0 items-center py-2">
                            <AppLogo className="scale-110 origin-left lg:scale-125" />
                            <p className="ml-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-caternet-blue">Super Admin</p>
                        </Link>
                        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-caternet-blue sm:text-[2.125rem]">
                            Login to Admin
                        </h1>

                        <div className="mt-8 border border-slate-200/90 bg-white p-6 shadow-[0_6px_28px_-8px_rgba(0,46,88,0.11)] ring-1 ring-slate-900/[0.03] sm:p-8">
                            <div className="mb-2 flex items-center gap-2" aria-hidden>
                                <span className="h-px w-6 bg-caternet-red" />
                                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Account</span>
                            </div>

                            <Form {...store.form()} resetOnSuccess={['password']} className="flex flex-col gap-5">
                                {({ processing, errors }) => (
                                    <>
                                        {status ? (
                                            <div className="border border-emerald-200/90 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-900">
                                                {status}
                                            </div>
                                        ) : null}
                                        {error ? (
                                            <div className="border border-red-200/90 bg-red-50/90 px-4 py-3 text-sm text-red-900">
                                                {error}
                                            </div>
                                        ) : null}

                                        <div className="space-y-4">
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
                                                    required
                                                    autoFocus
                                                    tabIndex={1}
                                                    autoComplete="email"
                                                    placeholder="you@company.com"
                                                    className={fieldClass}
                                                />
                                                <InputError message={errors.email} />
                                            </div>

                                            <div className="space-y-2">
                                                <div className="flex items-end justify-between gap-3">
                                                    <Label
                                                        htmlFor="password"
                                                        className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
                                                    >
                                                        Password
                                                    </Label>
                                                    {canResetPassword ? (
                                                        <TextLink
                                                            href={request()}
                                                            className="text-xs font-semibold text-caternet-blue underline-offset-2 hover:underline"
                                                            tabIndex={5}
                                                        >
                                                            Forgot password?
                                                        </TextLink>
                                                    ) : null}
                                                </div>
                                                <PasswordInput
                                                    id="password"
                                                    name="password"
                                                    required
                                                    tabIndex={2}
                                                    autoComplete="current-password"
                                                    placeholder="••••••••"
                                                    className={fieldClass}
                                                />
                                                <InputError message={errors.password} />
                                            </div>

                                            <div className="flex items-center gap-2.5">
                                                <Checkbox
                                                    id="remember"
                                                    name="remember"
                                                    tabIndex={3}
                                                    className="size-4 rounded border-slate-300"
                                                />
                                                <Label htmlFor="remember" className="text-sm font-normal text-slate-600">
                                                    Remember me on this device
                                                </Label>
                                            </div>

                                            <Button
                                                type="submit"
                                                className="h-11 w-full rounded-none bg-caternet-blue text-sm font-semibold text-white shadow-sm shadow-caternet-blue/15 transition-[background-color,box-shadow] hover:bg-[#002a4d] hover:shadow-md hover:shadow-caternet-blue/20"
                                                tabIndex={4}
                                                disabled={processing}
                                                data-test="login-button"
                                            >
                                                {processing ? (
                                                    <>
                                                        <Spinner />
                                                        <span>Signing in…</span>
                                                    </>
                                                ) : (
                                                    'Log in'
                                                )}
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>

                    </div>
                </div>
            </section>
        </MarketingLayout>
    );
}
