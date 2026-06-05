import { usePage } from '@inertiajs/react';
import type { SharedPageProps } from '@/types';
import { Mail, Phone } from 'lucide-react';

export function AppFooter() {
    const { branding } = usePage<SharedPageProps>().props;

    const supportEmail = branding?.support_email_address || 'support@caterflow.com';
    const supportPhone = branding?.support_phone_number || '07714740930';
    const displayName = branding?.name || 'caternet';

    return (
        <footer className="w-full border-t border-gray-200 bg-white py-12">
            <div className="mx-auto max-w-7xl px-8 flex flex-col md:flex-row items-center md:items-start justify-start gap-12 md:gap-32">
                
                {/* Logo Section */}
                <div className="flex flex-col items-center md:items-start flex-shrink-0">
                    <img 
                        src="/logo-light.png"
                        alt={displayName} 
                        className="h-10 w-auto object-contain"
                    />
                </div>

                {/* Support Section */}
                <div className="flex flex-col items-center md:items-start space-y-4">
                    <h4 className="text-[11px] font-extrabold text-gray-900 uppercase tracking-widest">
                        CONTACT SUPPORT
                    </h4>
                    <div className="flex flex-col space-y-3">
                        <a 
                            href={`mailto:${supportEmail}`} 
                            className="flex items-center gap-3 text-[13px] text-gray-600 hover:text-caternet-red transition-colors group"
                        >
                            <Mail className="h-4 w-4 text-gray-400 group-hover:text-caternet-red" />
                            {supportEmail}
                        </a>
                        <a 
                            href={`tel:${supportPhone}`}
                            className="flex items-center gap-3 text-[13px] text-gray-600 hover:text-caternet-red transition-colors group"
                        >
                            <Phone className="h-4 w-4 text-gray-400 group-hover:text-caternet-red" />
                            {supportPhone}
                        </a>
                    </div>
                </div>

            </div>
        </footer>
    );
}
