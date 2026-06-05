export interface Branding {
    id: number;
    organisation_id: number;
    name: string | null;
    domain: string | null;
    support_phone_number: string | null;
    support_email_address: string | null;
    dashboard_branding_message: string | null;
    invoice_payment_terms: string | null;
    favicon_image: string | null;
    brand_logo_image: string | null;
    dashboard_logo_image: string | null;
    created_at: string;
    updated_at: string;
}
