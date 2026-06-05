import { cn } from '@/lib/utils';

export default function AppLogo({ className }: { className?: string }) {
    return (
        <div className={cn("flex items-center gap-2", className)}>
            <img src="/logo-dark.png" alt="CaterFlow" className="h-10 w-auto object-contain" />
        </div>
    );
}
