import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    cardTitle: string;
    infoAside: ReactNode;
    detailsSection: ReactNode;
    mediaSection: ReactNode;
    footer: ReactNode;
};

export function SupplierProductFormShell({
    cardTitle,
    infoAside,
    detailsSection,
    mediaSection,
    footer,
}: Props) {
    return (
        <div className="w-full">
            <div className="rounded border border-gray-200 bg-white">
                <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
                    <h1 className="text-base font-semibold text-gray-900">{cardTitle}</h1>
                </div>

                <div className="flex flex-col gap-6 p-6 lg:flex-row lg:items-start">
                    <div className="min-w-0 flex-1">
                        <div className="w-full min-w-0 space-y-3">{detailsSection}</div>
                        <div className="mt-6 flex w-full gap-2">{footer}</div>
                    </div>

                    <div className="min-w-0 w-full shrink-0 space-y-4 lg:w-80">
                        <div className="space-y-4">{mediaSection}</div>
                        {infoAside}
                    </div>
                </div>
            </div>
        </div>
    );
}

/** Caternet admin form: labels above fields. */
export const productFieldLabelClass = 'text-xs font-medium';

/** Text inputs: match caternet `h-8 rounded-sm text-xs` (overrides default Input height). */
export const productFieldControlClass =
    'h-8 w-full rounded-sm border-input bg-transparent px-3 py-1 text-xs shadow-xs md:text-xs';

export const productTextareaClass = cn(
    'min-h-[120px] w-full rounded-sm border border-input bg-transparent px-3 py-2 text-xs shadow-xs outline-none',
    'placeholder:text-muted-foreground',
    'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
);

export function ProductFormNotice() {
    return (
        <div className="rounded border border-blue-100 bg-blue-50 p-4">
            <p className="text-xs leading-relaxed text-caternet-blue">
                FatSecret images and manual uploads are optional. A manual main image overrides the imported URL on the
                catalogue. Required fields are marked with a red asterisk (<span className="text-red-500">*</span>).
            </p>
        </div>
    );
}

export function SupplierFormNotice() {
    return (
        <div className="rounded border border-blue-100 bg-blue-50 p-4">
            <p className="text-xs leading-relaxed text-caternet-blue">
                The email is used to sign in to the supplier portal. When editing, leave password blank to keep the
                current password. Required fields are marked with a red asterisk (
                <span className="text-red-500">*</span>).
            </p>
        </div>
    );
}
