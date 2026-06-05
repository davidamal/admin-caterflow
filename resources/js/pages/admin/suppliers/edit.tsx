import { Form, Head, Link } from '@inertiajs/react';
import { Building2, KeyRound, Mail, Phone, User } from 'lucide-react';
import { useState } from 'react';
import AdminSupplierController, { update } from '@/actions/App/Http/Controllers/AdminSupplierController';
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

type SupplierPayload = {
    id: number;
    name: string;
    email: string;
    phone: string;
    company_name: string;
    address: string;
    status: boolean;
};

type Props = {
    supplier: SupplierPayload;
};

export default function AdminSupplierEdit({ supplier }: Props) {
    const [status, setStatus] = useState<string>(supplier.status ? '1' : '0');

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard.url() },
        { title: 'Suppliers', href: AdminSupplierController.index.url() },
        { title: 'Edit supplier', href: AdminSupplierController.edit.url(supplier.id) },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit supplier — ${supplier.name}`} />

            <Form action={update(supplier.id)} className="w-full" options={{ preserveScroll: true }}>
                {({ errors, processing }) => (
                    <SupplierProductFormShell
                        cardTitle="Edit supplier"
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
                                            defaultValue={supplier.name}
                                            autoComplete="name"
                                            className={`${productFieldControlClass} pr-8`}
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
                                            defaultValue={supplier.email}
                                            autoComplete="email"
                                            className={`${productFieldControlClass} pr-8`}
                                        />
                                        <Mail className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.email} className="text-xs text-red-600" />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="password" className={productFieldLabelClass}>
                                        New password <span className="text-gray-500">(optional)</span>
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="password"
                                            name="password"
                                            type="password"
                                            autoComplete="new-password"
                                            className={`${productFieldControlClass} pr-8`}
                                            placeholder="Leave blank to keep current"
                                        />
                                        <KeyRound className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.password} className="text-xs text-red-600" />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="password_confirmation" className={productFieldLabelClass}>
                                        Confirm new password
                                    </Label>
                                    <Input
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        type="password"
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
                                            defaultValue={supplier.phone}
                                            autoComplete="tel"
                                            className={`${productFieldControlClass} pr-8`}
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
                                            defaultValue={supplier.company_name}
                                            className={`${productFieldControlClass} pr-8`}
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
                                        defaultValue={supplier.address}
                                        className={productTextareaClass}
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
                                    <li>Updating email changes the address used to sign in.</li>
                                    <li>Only fill password fields when you want to reset the supplier&apos;s password.</li>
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
                                    Save changes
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
