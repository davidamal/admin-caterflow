import type { Auth } from './auth';
import type { Branding } from './branding';

export interface SharedPageProps {
    name: string;
    auth: Auth;
    sidebarOpen: boolean;
    branding: Branding | null;
    [key: string]: unknown;
}

export type * from './auth';
export type * from './navigation';
export type * from './ui';
export type * from './branding';
