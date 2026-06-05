import { Form, Head, Link } from '@inertiajs/react';
import { Building2, KeyRound, Mail, Phone, User } from 'lucide-react';
import { useState } from 'react';
import AdminSupplierController, { store } from '@/actions/App/Http/Controllers/AdminSupplierController';
import InputError from '@/components/input-error';
import {
    productFieldControlClass,
    productFieldLabelClass,
    productTextareaClass,
    SupplierFormNotice,
    SupplierProductFormShell,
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

export default function AdminSupplierCreate() {
    const [status, setStatus] = useState<string>('1');

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard.url() },
        { title: 'Suppliers', href: AdminSupplierController.index.url() },
        { title: 'Add supplier', href: AdminSupplierController.create.url() },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add supplier" />

            <Form action={store()} className="w-full" options={{ preserveScroll: true }}>
                {({ errors, processing }) => (
                    <SupplierProductFormShell
                        cardTitle="Add supplier"
                        infoAside={<SupplierFormNotice />}
                        detailsSection={
                            <>
                                <input type="hidden" name="status" value={status} />

                                <div className="space-y-1.5">
                                    <Label htmlFor="name" className={productFieldLabelClass}>
                                        Name <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="name"
                                            name="name"
                                            required
                                            autoComplete="name"
                                            className={`${productFieldControlClass} pr-8`}
                                            placeholder="Contact or display name"
                                        />
                                        <User className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.name} className="text-xs text-red-600" />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="email" className={productFieldLabelClass}>
                                        Email <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            required
                                            autoComplete="email"
                                            className={`${productFieldControlClass} pr-8`}
                                            placeholder="Login email"
                                        />
                                        <Mail className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.email} className="text-xs text-red-600" />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="password" className={productFieldLabelClass}>
                                        Password <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="password"
                                            name="password"
                                            type="password"
                                            required
                                            autoComplete="new-password"
                                            className={`${productFieldControlClass} pr-8`}
                                        />
                                        <KeyRound className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.password} className="text-xs text-red-600" />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="password_confirmation" className={productFieldLabelClass}>
                                        Confirm password <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        type="password"
                                        required
                                        autoComplete="new-password"
                                        className={productFieldControlClass}
                                    />
                                    <InputError message={errors.password_confirmation} className="text-xs text-red-600" />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="phone" className={productFieldLabelClass}>
                                        Phone
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="phone"
                                            name="phone"
                                            type="tel"
                                            autoComplete="tel"
                                            className={`${productFieldControlClass} pr-8`}
                                            placeholder="Optional"
                                        />
                                        <Phone className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.phone} className="text-xs text-red-600" />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="company_name" className={productFieldLabelClass}>
                                        Company name
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="company_name"
                                            name="company_name"
                                            className={`${productFieldControlClass} pr-8`}
                                            placeholder="Optional"
                                        />
                                        <Building2 className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.company_name} className="text-xs text-red-600" />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="address" className={productFieldLabelClass}>
                                        Address
                                    </Label>
                                    <textarea
                                        id="address"
                                        name="address"
                                        rows={4}
                                        className={productTextareaClass}
                                        placeholder="Optional"
                                    />
                                    <InputError message={errors.address} className="text-xs text-red-600" />
                                </div>

                                <div className="space-y-1.5">
                                    <Label className={productFieldLabelClass} htmlFor="status_select">
                                        Status
                                    </Label>
                                    <Select value={status} onValueChange={setStatus}>
                                        <SelectTrigger id="status_select" className="h-8 w-full rounded-sm text-xs">
                                            <SelectValue placeholder="Status" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-sm">
                                            <SelectItem value="1" className="text-xs">
                                                Active
                                            </SelectItem>
                                            <SelectItem value="0" className="text-xs">
                                                Inactive
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.status} className="text-xs text-red-600" />
                                </div>
                            </>
                        }
                        mediaSection={
                            <div className="text-xs text-gray-600 space-y-2">
                                <p className="font-medium text-gray-800">Supplier portal</p>
                                <ul className="list-disc space-y-1 pl-4">
                                    <li>The email and password you set here are used to sign in to the supplier portal.</li>
                                    <li>Choose a strong password; it can be changed later when editing this supplier.</li>
                                </ul>
                            </div>
                        }
                        footer={
                            <>
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={processing}
                                    className="rounded-sm bg-caternet-red text-xs text-white hover:bg-[#a00c26]"
                                >
                                    Save supplier
                                </Button>
                                <Button
                                    variant="outline"
                                    type="button"
                                    size="sm"
                                    className="rounded-sm border-gray-300 bg-white text-xs"
                                    asChild
                                >
                                    <Link href={AdminSupplierController.index.url()}>Cancel</Link>
                                </Button>
                            </>
                        }
                    />
                )}
            </Form>
        </AppLayout>
    );
}
