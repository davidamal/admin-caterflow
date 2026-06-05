import { Form, Head, Link } from '@inertiajs/react';
import { Boxes, Hash, ImageIcon, Images, PoundSterling } from 'lucide-react';
import { useState } from 'react';
import AdminProductController, { store } from '@/actions/App/Http/Controllers/AdminProductController';
import InputError from '@/components/input-error';
import { CategorySearchField } from '@/components/supplier/category-search-field';
import { FatSecretImagePreviews } from '@/components/supplier/fatsecret-image-previews';
import {
    ProductFormNotice,
    productFieldControlClass,
    productFieldLabelClass,
    productTextareaClass,
    SupplierProductFormShell,
} from '@/components/supplier/product-form-shell';
import { ProductNameFatSecretField } from '@/components/supplier/product-name-fatsecret-field';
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
import {
    getFatSecretImageUrls,
    getFatSecretSubCategoryLabels,
    getPrimaryFatSecretImageUrl,
} from '@/hooks/use-fatsecret-name-search';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type SupplierOption = { id: number; label: string };

type Props = {
    suppliers: SupplierOption[];
};

export default function AdminProductCreate({ suppliers }: Props) {
    const [supplierId, setSupplierId] = useState(String(suppliers[0]?.id ?? ''));
    const [categoryName, setCategoryName] = useState('');
    const [fatsecretFoodId, setFatsecretFoodId] = useState('');
    const [imageImportUrl, setImageImportUrl] = useState('');
    const [fatsecretMainImageUrl, setFatsecretMainImageUrl] = useState('');
    const [fatsecretImageUrls, setFatsecretImageUrls] = useState<string[]>([]);
    const [status, setStatus] = useState<string>('1');

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard.url() },
        { title: 'Products', href: AdminProductController.index.url() },
        { title: 'Add product', href: AdminProductController.create.url() },
    ];

    if (suppliers.length === 0) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Add product" />
                <p className="rounded-sm border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    No suppliers exist yet. Create a supplier in the database before adding catalogue products.
                </p>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add product" />

            <Form
                action={store()}
                encType="multipart/form-data"
                className="w-full"
                options={{ preserveScroll: true }}
            >
                {({ errors, processing }) => (
                    <SupplierProductFormShell
                        cardTitle="Add product"
                        infoAside={<ProductFormNotice />}
                        detailsSection={
                            <>
                                <input type="hidden" name="fatsecret_food_id" value={fatsecretFoodId} />
                                <input type="hidden" name="fatsecret_main_image_url" value={fatsecretMainImageUrl} />
                                <input
                                    type="hidden"
                                    name="fatsecret_image_urls"
                                    value={JSON.stringify(fatsecretImageUrls)}
                                />
                                <input type="hidden" name="image_import_url" value={imageImportUrl} />
                                <input type="hidden" name="status" value={status} />
                                <input type="hidden" name="supplier_id" value={supplierId} />

                                <div className="space-y-1.5">
                                    <Label htmlFor="supplier_id" className={productFieldLabelClass}>
                                        Supplier <span className="text-red-500">*</span>
                                    </Label>
                                    <Select value={supplierId} onValueChange={setSupplierId} required>
                                        <SelectTrigger id="supplier_id" className="h-8 w-full rounded-sm text-xs">
                                            <SelectValue placeholder="Select supplier" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-sm">
                                            {suppliers.map((s) => (
                                                <SelectItem key={s.id} value={String(s.id)} className="text-xs">
                                                    {s.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.supplier_id} className="text-xs text-red-600" />
                                </div>

                                <ProductNameFatSecretField
                                    id="name"
                                    initialValue=""
                                    nameError={errors.name}
                                    onFatSecretPick={(hit) => {
                                        setFatsecretFoodId(hit.food_id);
                                        const urls = getFatSecretImageUrls(hit);
                                        const primary = getPrimaryFatSecretImageUrl(hit);
                                        setFatsecretImageUrls(urls);
                                        setFatsecretMainImageUrl(primary ?? '');
                                        setImageImportUrl(primary ?? '');

                                        const subs = getFatSecretSubCategoryLabels(hit);

                                        if (subs[0]) {
                                            setCategoryName(subs[0]);
                                        }
                                    }}
                                />

                                <div className="space-y-1.5">
                                    <Label htmlFor="sku" className={productFieldLabelClass}>
                                        SKU
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="sku"
                                            name="sku"
                                            className={`${productFieldControlClass} pr-8`}
                                            placeholder="Supplier code"
                                        />
                                        <Hash className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.sku} className="text-xs text-red-600" />
                                </div>

                                <CategorySearchField
                                    id="category_name"
                                    value={categoryName}
                                    onChange={setCategoryName}
                                    error={errors.category_name}
                                />

                                <div className="space-y-1.5">
                                    <Label htmlFor="price" className={productFieldLabelClass}>
                                        Price <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="price"
                                            name="price"
                                            type="number"
                                            inputMode="decimal"
                                            step="0.01"
                                            min="0"
                                            required
                                            className={`${productFieldControlClass} pr-8`}
                                            placeholder="0.00"
                                        />
                                        <PoundSterling className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.price} className="text-xs text-red-600" />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="cost_price" className={productFieldLabelClass}>
                                        Cost price
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="cost_price"
                                            name="cost_price"
                                            type="number"
                                            inputMode="decimal"
                                            step="0.01"
                                            min="0"
                                            className={`${productFieldControlClass} pr-8`}
                                            placeholder="Optional"
                                        />
                                        <PoundSterling className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.cost_price} className="text-xs text-red-600" />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="stock_quantity" className={productFieldLabelClass}>
                                        Stock quantity <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="stock_quantity"
                                            name="stock_quantity"
                                            type="number"
                                            min="0"
                                            step="1"
                                            required
                                            defaultValue={0}
                                            className={`${productFieldControlClass} pr-8`}
                                        />
                                        <Boxes className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.stock_quantity} className="text-xs text-red-600" />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="description" className={productFieldLabelClass}>
                                        Description
                                    </Label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        rows={6}
                                        className={productTextareaClass}
                                        placeholder="Product details"
                                    />
                                    <InputError message={errors.description} className="text-xs text-red-600" />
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
                            <>
                                <FatSecretImagePreviews urls={fatsecretImageUrls} />

                                <div className="space-y-1.5">
                                    <Label htmlFor="image" className={productFieldLabelClass}>
                                        Main image <span className="text-gray-500">(optional)</span>
                                    </Label>
                                    <p className="text-[11px] text-gray-500">
                                        Upload from your device or use FatSecret images above. Manual upload
                                        overrides the imported URL for the catalogue.
                                    </p>
                                    <div className="relative">
                                        <Input
                                            id="image"
                                            name="image"
                                            type="file"
                                            accept="image/*"
                                            className={`${productFieldControlClass} cursor-pointer py-1.5 pr-8 file:mr-2 file:rounded-sm file:border-0 file:bg-gray-100 file:px-2 file:text-xs file:font-medium file:text-gray-700`}
                                        />
                                        <ImageIcon className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.image} className="text-xs text-red-600" />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="gallery" className={productFieldLabelClass}>
                                        Gallery <span className="text-gray-500">(optional)</span>
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="gallery"
                                            name="gallery[]"
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            className={`${productFieldControlClass} cursor-pointer py-1.5 pr-8 file:mr-2 file:rounded-sm file:border-0 file:bg-gray-100 file:px-2 file:text-xs file:font-medium file:text-gray-700`}
                                        />
                                        <Images className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.gallery} className="text-xs text-red-600" />
                                </div>
                            </>
                        }
                        footer={
                            <>
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={processing}
                                    className="rounded-sm bg-caternet-red text-xs text-white hover:bg-[#a00c26]"
                                >
                                    Save product
                                </Button>
                                <Button
                                    variant="outline"
                                    type="button"
                                    size="sm"
                                    className="rounded-sm border-gray-300 bg-white text-xs"
                                    asChild
                                >
                                    <Link href={AdminProductController.index.url()}>Cancel</Link>
                                </Button>
                            </>
                        }
                    />
                )}
            </Form>
        </AppLayout>
    );
}
