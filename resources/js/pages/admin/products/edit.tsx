import { Form, Head, Link } from '@inertiajs/react';
import { Boxes, Hash, ImageIcon, Images, PoundSterling } from 'lucide-react';
import { useState } from 'react';
import AdminProductController, { update } from '@/actions/App/Http/Controllers/AdminProductController';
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

type GalleryItem = { path: string; url: string };

type ProductPayload = {
    id: number;
    supplier_id: number;
    name: string;
    sku: string | null;
    price: string;
    cost_price: string;
    stock_quantity: number;
    category_name: string;
    fatsecret_food_id: string | null;
    fatsecret_main_image_url: string | null;
    fatsecret_image_urls: string[];
    description: string;
    image_url: string | null;
    gallery: GalleryItem[];
    status: boolean;
};

type SupplierOption = { id: number; label: string };

type Props = {
    product: ProductPayload;
    suppliers: SupplierOption[];
};

export default function AdminProductEdit({ product, suppliers }: Props) {
    const [supplierId, setSupplierId] = useState(String(product.supplier_id));
    const [removeGallery, setRemoveGallery] = useState<string[]>([]);
    const [categoryName, setCategoryName] = useState(product.category_name ?? '');
    const [fatsecretFoodId, setFatsecretFoodId] = useState(product.fatsecret_food_id ?? '');
    const [imageImportUrl, setImageImportUrl] = useState(
        () => product.fatsecret_main_image_url ?? '',
    );
    const [fatsecretMainImageUrl, setFatsecretMainImageUrl] = useState(
        () => product.fatsecret_main_image_url ?? '',
    );
    const [fatsecretImageUrls, setFatsecretImageUrls] = useState<string[]>(
        () => product.fatsecret_image_urls ?? [],
    );
    const [status, setStatus] = useState<string>(product.status ? '1' : '0');

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard.url() },
        { title: 'Products', href: AdminProductController.index.url() },
        { title: 'Edit product', href: AdminProductController.edit.url(product.id) },
    ];

    const toggleRemove = (path: string) => {
        setRemoveGallery((prev) => (prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path]));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit — ${product.name}`} />

            <Form
                action={update(product.id)}
                encType="multipart/form-data"
                className="w-full"
                options={{ preserveScroll: true }}
            >
                {({ errors, processing }) => (
                    <SupplierProductFormShell
                        cardTitle="Edit product"
                        infoAside={<ProductFormNotice />}
                        detailsSection={
                            <>
                                {removeGallery.map((path) => (
                                    <input key={path} type="hidden" name="remove_gallery[]" value={path} />
                                ))}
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
                                    <Label htmlFor="supplier_id_edit" className={productFieldLabelClass}>
                                        Supplier <span className="text-red-500">*</span>
                                    </Label>
                                    <Select value={supplierId} onValueChange={setSupplierId} required>
                                        <SelectTrigger id="supplier_id_edit" className="h-8 w-full rounded-sm text-xs">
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
                                    initialValue={product.name}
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
                                    hint={
                                        <span>
                                            Pick a food to load FatSecret images and suggest a category label.
                                        </span>
                                    }
                                />

                                <div className="space-y-1.5">
                                    <Label htmlFor="sku" className={productFieldLabelClass}>
                                        SKU
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="sku"
                                            name="sku"
                                            defaultValue={product.sku ?? ''}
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
                                            defaultValue={product.price}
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
                                            defaultValue={product.cost_price}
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
                                            defaultValue={product.stock_quantity}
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
                                        defaultValue={product.description}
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
                                {fatsecretImageUrls.length === 0 && product.image_url ? (
                                    <div className="rounded border border-gray-200 bg-gray-50 p-3">
                                        <p className={productFieldLabelClass}>Current catalogue image</p>
                                        <img
                                            src={product.image_url}
                                            alt=""
                                            className="mt-2 h-32 max-w-full object-contain"
                                        />
                                        <p className="mt-2 text-[10px] text-gray-500">
                                            Upload a new file below, pick FatSecret images, or save to keep this image.
                                        </p>
                                    </div>
                                ) : null}

                                <FatSecretImagePreviews urls={fatsecretImageUrls} />

                                <div className="space-y-1.5">
                                    <Label htmlFor="image" className={productFieldLabelClass}>
                                        Main image <span className="text-gray-500">(optional)</span>
                                    </Label>
                                    <p className="text-[11px] text-gray-500">
                                        Replace the current image by choosing a file from your device.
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

                                {product.gallery.length > 0 ? (
                                    <div className="space-y-1.5">
                                        <Label className={productFieldLabelClass}>Gallery — remove</Label>
                                        <div className="flex flex-wrap gap-3">
                                            {product.gallery.map((g) => (
                                                <label
                                                    key={g.path}
                                                    className={`flex cursor-pointer flex-col items-center gap-2 rounded border p-3 text-xs ${
                                                        removeGallery.includes(g.path)
                                                            ? 'border-caternet-red bg-red-50'
                                                            : 'border-gray-200 bg-white'
                                                    }`}
                                                >
                                                    <img src={g.url} alt="" className="h-20 w-20 rounded object-cover" />
                                                    <span className="flex items-center gap-1.5 text-gray-700">
                                                        <input
                                                            type="checkbox"
                                                            checked={removeGallery.includes(g.path)}
                                                            onChange={() => toggleRemove(g.path)}
                                                            className="size-4 rounded border-gray-300"
                                                        />
                                                        Remove
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                ) : null}

                                <div className="space-y-1.5">
                                    <Label htmlFor="gallery" className={productFieldLabelClass}>
                                        Add gallery images <span className="text-gray-500">(optional)</span>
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
