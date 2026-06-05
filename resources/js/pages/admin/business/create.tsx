import AdminBusinessController, { store } from '@/actions/App/Http/Controllers/AdminBusinessController';
import InputError from '@/components/input-error';
import {
    productFieldControlClass,
    productFieldLabelClass,
} from '@/components/supplier/product-form-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';
import { Form, Head, Link } from '@inertiajs/react';
import { Building2, KeyRound, Mail, MapPin, User } from 'lucide-react';
import { useState } from 'react';

export default function AdminBusinessCreate() {
    const [vatRegistered, setVatRegistered] = useState<string>('0');

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard.url() },
        { title: 'Business', href: AdminBusinessController.index.url() },
        { title: 'Add business', href: AdminBusinessController.create.url() },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add business" />

            <Form action={store()} className="w-full" options={{ preserveScroll: true }}>
                {({ errors, processing }) => (
                    <div className="rounded border border-gray-200 bg-white">
                        <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
                            <h1 className="text-base font-semibold text-gray-900">Add business</h1>
                            <p className="mt-1 text-xs text-gray-600">
                                Create a top-level organisation and a primary user. An invitation email is sent to the
                                user&apos;s email address.
                            </p>
                        </div>

                        <div className="space-y-8 p-6">
                            <input type="hidden" name="organisation[vat_registered]" value={vatRegistered} />

                            <section className="space-y-4">
                                <h2 className="flex items-center gap-2 text-sm font-semibold text-caternet-red">
                                    <Building2 className="size-4" />
                                    Organisation
                                </h2>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5 sm:col-span-2">
                                        <Label htmlFor="org_name" className={productFieldLabelClass}>
                                            Business name <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="org_name"
                                            name="organisation[name]"
                                            required
                                            className={productFieldControlClass}
                                            placeholder="Registered business name"
                                        />
                                        <InputError
                                            message={errors['organisation.name']}
                                            className="text-xs text-red-600"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="org_email" className={productFieldLabelClass}>
                                            Organisation email <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="org_email"
                                                name="organisation[email]"
                                                type="email"
                                                required
                                                autoComplete="organization"
                                                className={`${productFieldControlClass} pr-8`}
                                                placeholder="contact@business.com"
                                            />
                                            <Mail className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        <InputError
                                            message={errors['organisation.email']}
                                            className="text-xs text-red-600"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="org_phone" className={productFieldLabelClass}>
                                            Office phone
                                        </Label>
                                        <Input
                                            id="org_phone"
                                            name="organisation[office_number]"
                                            type="tel"
                                            className={productFieldControlClass}
                                            placeholder="Optional"
                                        />
                                        <InputError
                                            message={errors['organisation.office_number']}
                                            className="text-xs text-red-600"
                                        />
                                    </div>

                                    <div className="space-y-1.5 sm:col-span-2">
                                        <Label htmlFor="org_address_line_1" className={productFieldLabelClass}>
                                            Address line 1 <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="org_address_line_1"
                                                name="organisation[address_line_1]"
                                                required
                                                className={`${productFieldControlClass} pr-8`}
                                                placeholder="Street address"
                                            />
                                            <MapPin className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        <InputError
                                            message={errors['organisation.address_line_1']}
                                            className="text-xs text-red-600"
                                        />
                                    </div>

                                    <div className="space-y-1.5 sm:col-span-2">
                                        <Label htmlFor="org_address_line_2" className={productFieldLabelClass}>
                                            Address line 2
                                        </Label>
                                        <Input
                                            id="org_address_line_2"
                                            name="organisation[address_line_2]"
                                            className={productFieldControlClass}
                                            placeholder="Optional"
                                        />
                                        <InputError
                                            message={errors['organisation.address_line_2']}
                                            className="text-xs text-red-600"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="org_town" className={productFieldLabelClass}>
                                            Town / city
                                        </Label>
                                        <Input
                                            id="org_town"
                                            name="organisation[town_city]"
                                            className={productFieldControlClass}
                                        />
                                        <InputError
                                            message={errors['organisation.town_city']}
                                            className="text-xs text-red-600"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="org_postcode" className={productFieldLabelClass}>
                                            Postcode
                                        </Label>
                                        <Input
                                            id="org_postcode"
                                            name="organisation[postcode]"
                                            className={productFieldControlClass}
                                        />
                                        <InputError
                                            message={errors['organisation.postcode']}
                                            className="text-xs text-red-600"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="org_country" className={productFieldLabelClass}>
                                            Country
                                        </Label>
                                        <Input
                                            id="org_country"
                                            name="organisation[country]"
                                            className={productFieldControlClass}
                                        />
                                        <InputError
                                            message={errors['organisation.country']}
                                            className="text-xs text-red-600"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="org_reg" className={productFieldLabelClass}>
                                            Company registration number
                                        </Label>
                                        <Input
                                            id="org_reg"
                                            name="organisation[registration_number]"
                                            className={productFieldControlClass}
                                        />
                                        <InputError
                                            message={errors['organisation.registration_number']}
                                            className="text-xs text-red-600"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className={productFieldLabelClass} htmlFor="org_vat_reg">
                                            VAT registered
                                        </Label>
                                        <Select value={vatRegistered} onValueChange={setVatRegistered}>
                                            <SelectTrigger id="org_vat_reg" className="h-8 w-full rounded-sm text-xs">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-sm">
                                                <SelectItem value="0" className="text-xs">
                                                    No
                                                </SelectItem>
                                                <SelectItem value="1" className="text-xs">
                                                    Yes
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <InputError
                                            message={errors['organisation.vat_registered']}
                                            className="text-xs text-red-600"
                                        />
                                    </div>

                                    <div className="space-y-1.5 sm:col-span-2">
                                        <Label htmlFor="org_vat_number" className={productFieldLabelClass}>
                                            VAT number {vatRegistered === '1' ? <span className="text-red-500">*</span> : null}
                                        </Label>
                                        <Input
                                            id="org_vat_number"
                                            name="organisation[vat_number]"
                                            className={productFieldControlClass}
                                            placeholder={vatRegistered === '1' ? 'Required when VAT registered' : 'Optional'}
                                            required={vatRegistered === '1'}
                                        />
                                        <InputError
                                            message={errors['organisation.vat_number']}
                                            className="text-xs text-red-600"
                                        />
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-4 border-t border-gray-200 pt-8">
                                <h2 className="flex items-center gap-2 text-sm font-semibold text-caternet-red">
                                    <User className="size-4" />
                                    Primary user
                                </h2>
                                <p className="text-xs text-gray-600">
                                    This person is linked to the organisation and receives the invitation email. They can
                                    sign in to the buyer portal with the password you set below.
                                </p>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="user_first_name" className={productFieldLabelClass}>
                                            First name <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="user_first_name"
                                            name="user[first_name]"
                                            required
                                            autoComplete="given-name"
                                            className={productFieldControlClass}
                                        />
                                        <InputError message={errors['user.first_name']} className="text-xs text-red-600" />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="user_last_name" className={productFieldLabelClass}>
                                            Last name <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="user_last_name"
                                            name="user[last_name]"
                                            required
                                            autoComplete="family-name"
                                            className={productFieldControlClass}
                                        />
                                        <InputError message={errors['user.last_name']} className="text-xs text-red-600" />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="user_email" className={productFieldLabelClass}>
                                            Email <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="user_email"
                                                name="user[email]"
                                                type="email"
                                                required
                                                autoComplete="email"
                                                className={`${productFieldControlClass} pr-8`}
                                            />
                                            <Mail className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        <InputError message={errors['user.email']} className="text-xs text-red-600" />
                                    </div>

                                    {/* <div className="space-y-1.5">
                                        <Label htmlFor="user_username" className={productFieldLabelClass}>
                                            Username
                                        </Label>
                                        <Input
                                            id="user_username"
                                            name="user[username]"
                                            autoComplete="username"
                                            className={productFieldControlClass}
                                            placeholder="Optional; defaults to email if not used"
                                        />
                                        <InputError message={errors['user.username']} className="text-xs text-red-600" />
                                    </div> */}

                                    <div className="space-y-1.5">
                                        <Label htmlFor="user_password" className={productFieldLabelClass}>
                                            Password <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="user_password"
                                                name="user[password]"
                                                type="password"
                                                required
                                                autoComplete="new-password"
                                                className={`${productFieldControlClass} pr-8`}
                                            />
                                            <KeyRound className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        <InputError message={errors['user.password']} className="text-xs text-red-600" />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="user_password_confirmation" className={productFieldLabelClass}>
                                            Confirm password <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="user_password_confirmation"
                                            name="user[password_confirmation]"
                                            type="password"
                                            required
                                            autoComplete="new-password"
                                            className={productFieldControlClass}
                                        />
                                        <InputError
                                            message={errors['user.password_confirmation']}
                                            className="text-xs text-red-600"
                                        />
                                    </div>
                                </div>
                            </section>

                            <div className="flex flex-wrap gap-2 border-t border-gray-200 pt-6">
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={processing}
                                    className="rounded-sm bg-caternet-red text-xs text-white hover:bg-[#a00c26]"
                                >
                                    Create business
                                </Button>
                                <Button
                                    variant="outline"
                                    type="button"
                                    size="sm"
                                    className="rounded-sm border-gray-300 bg-white text-xs"
                                    asChild
                                >
                                    <Link href={AdminBusinessController.index.url()}>Cancel</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </Form>
        </AppLayout>
    );
}
