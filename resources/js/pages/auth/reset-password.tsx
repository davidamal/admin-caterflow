import { Form, Head, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import MarketingLayout from '@/layouts/marketing-layout';
import { login } from '@/routes';
import { update } from '@/routes/password';

const fieldClass =
    'h-11 rounded-none border-slate-200 bg-[#FAFAFB] px-4 text-sm text-slate-800 shadow-none transition-[border-color,box-shadow,background-color] focus-visible:border-caternet-blue focus-visible:ring-2 focus-visible:ring-caternet-blue/20 md:text-sm';

const readOnlyFieldClass =
    'h-11 cursor-not-allowed rounded-none border-slate-200 bg-slate-100 px-4 text-sm text-slate-600 shadow-none md:text-sm';

type Props = {
    token: string;
    email: string;
};

export default function ResetPassword({ token, email }: Props) {
    return (
        <MarketingLayout>
            <Head title="Reset password — Caterflow" />

            <section className="border-b border-slate-200/80 bg-gradient-to-b from-white via-[#FAFAFB] to-[#F2F3F5]">
                <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
                    <div className="mx-auto w-full max-w-[440px]">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-caternet-blue">Account recovery</p>
                        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-caternet-blue sm:text-[2.125rem]">
                            Choose a new password
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                            Your email is confirmed below. Enter a strong password you haven&apos;t used elsewhere for this account.
                        </p>

                        <div className="mt-8 border border-slate-200/90 bg-white p-6 shadow-[0_6px_28px_-8px_rgba(0,46,88,0.11)] ring-1 ring-slate-900/[0.03] sm:p-8">
                            <div className="mb-2 flex items-center gap-2" aria-hidden>
                                <span className="h-px w-6 bg-caternet-red" />
                                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">New password</span>
                            </div>

                            <Form
                                {...update.form()}
                                transform={(data) => ({ ...data, token, email })}
                                resetOnSuccess={['password', 'password_confirmation']}
                                className="flex flex-col gap-5"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="email"
                                                className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
                                            >
                                                Email
                                            </Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                name="email"
                                                autoComplete="email"
                                                value={email}
                                                readOnly
                                                className={readOnlyFieldClass}
                                            />
                                            <InputError message={errors.email} />
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="password"
                                                className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
                                            >
                                                New password
                                            </Label>
                                            <PasswordInput
                                                id="password"
                                                name="password"
                                                autoComplete="new-password"
                                                autoFocus
                                                placeholder="••••••••"
                                                className={fieldClass}
                                            />
                                            <InputError message={errors.password} />
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="password_confirmation"
                                                className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
                                            >
                                                Confirm new password
                                            </Label>
                                            <PasswordInput
                                                id="password_confirmation"
                                                name="password_confirmation"
                                                autoComplete="new-password"
                                                placeholder="••••••••"
                                                className={fieldClass}
                                            />
                                            <InputError message={errors.password_confirmation} />
                                        </div>

                                        <Button
                                            type="submit"
                                            className="h-11 w-full rounded-none bg-caternet-blue text-sm font-semibold text-white shadow-sm shadow-caternet-blue/15 transition-[background-color,box-shadow] hover:bg-[#002a4d] hover:shadow-md hover:shadow-caternet-blue/20"
                                            disabled={processing}
                                            data-test="reset-password-button"
                                        >
                                            {processing ? (
                                                <>
                                                    <Spinner />
                                                    <span>Updating password…</span>
                                                </>
                                            ) : (
                                                'Reset password'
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
