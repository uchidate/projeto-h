import Link from '@/components/i18n/LocalizedLink'
import Image from 'next/image'
import type { Heart } from 'lucide-react'

export type DashboardAction = {
    label: string
    description: string
    href: string
    icon: typeof Heart
    done?: boolean
}

export function StatCard({ icon: Icon, label, value, href }: { icon: typeof Heart; label: string; value: number; href: string }) {
    return (
        <Link href={href} className="flex items-center gap-3 border border-border bg-surface p-4 hover:border-accent/50 transition-colors">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-accent/10 text-accent">
                <Icon className="h-4 w-4" />
            </span>
            <span>
                <span className="block text-[22px] font-black leading-none text-foreground">{value}</span>
                <span className="mt-0.5 block text-[10px] font-black uppercase tracking-widest text-muted">{label}</span>
            </span>
        </Link>
    )
}

export function FollowedMiniCard({ href, title, subtitle, imageUrl }: { href: string; title: string; subtitle?: string; imageUrl?: string | null }) {
    return (
        <Link href={href} className="group flex items-center gap-3 border border-border bg-surface p-3 transition-colors hover:border-accent/50">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden bg-background">
                {imageUrl ? (
                    <Image src={imageUrl} alt={title} fill className="object-cover object-top" sizes="48px" />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-[18px] font-black text-accent/50">{title[0]}</div>
                )}
            </div>
            <span className="min-w-0">
                <span className="block truncate text-[13px] font-black text-foreground group-hover:text-accent">{title}</span>
                {subtitle && <span className="mt-0.5 block truncate text-[11px] font-semibold text-muted">{subtitle}</span>}
            </span>
        </Link>
    )
}
