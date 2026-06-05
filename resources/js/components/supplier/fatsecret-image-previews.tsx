import { productFieldLabelClass } from '@/components/supplier/product-form-shell';

/** Human-readable size hint from FatSecret CDN URLs (e.g. `_1024x1024.png`). */
export function fatSecretImageDimensionLabel(url: string): string {
    const m = url.match(/_(\d+)x(\d+)/);
    if (m) {
        return `${m[1]}×${m[2]}`;
    }

    return 'Image';
}

type Props = {
    urls: string[];
    title?: string;
};

export function FatSecretImagePreviews({ urls, title = 'FatSecret images' }: Props) {
    if (urls.length === 0) {
        return (
            <div className="space-y-2 text-[11px] leading-relaxed text-gray-600">
                <p>
                    In the product name field, open the search list and click <strong>Use this food</strong> (or press
                    Enter on a highlighted row). We then call FatSecret <code className="text-[10px]">food.get</code> to
                    load every image size.
                </p>
                <p className="text-gray-500">
                    If nothing appears here after that, your Platform account is not returning{' '}
                    <code className="text-[10px]">food_images</code> — enable Premier food images for your API key, or
                    use OAuth scope <code className="text-[10px]">premier</code> where applicable.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <p className={productFieldLabelClass}>{title}</p>
            <p className="text-[11px] text-gray-500">
                Stored from <code className="text-[10px]">food_images.food_image</code> — same order as the API.
            </p>
            <div className="flex flex-wrap gap-2">
                {urls.map((url) => (
                    <div
                        key={url}
                        className="flex flex-col items-center gap-1 rounded border border-gray-200 bg-gray-50/80 p-2"
                    >
                        <img
                            src={url}
                            alt=""
                            className="h-20 w-20 rounded border border-gray-200 object-cover"
                        />
                        <span className="max-w-28 truncate text-center text-[10px] text-gray-600">
                            {fatSecretImageDimensionLabel(url)}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
