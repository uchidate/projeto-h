import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { Users } from 'lucide-react'
import type { WPGroup } from '@/lib/wordpress/types'
import { getWPImage, getYear, stripHtml } from '@/lib/utils'
import { getGeneration } from '@/lib/constants/generations'
import { estaEmAlta } from '@/lib/constants/em-alta'

const TEXTOS_CARTAO = {
    pt: { ended: 'encerrado', hot: 'em alta', since: (y: number | string) => `desde ${y}` },
    en: { ended: 'ended', hot: 'trending', since: (y: number | string) => `since ${y}` },
}

const TYPE_PT: Record<string, string> = {
    girl_group: 'Girl Group',
    boy_group:  'Boy Group',
    co_ed:      'Co-Ed',
    solo:       'Solo',
}

export function nameToGradient(name: string): string {
    let h = 0
    for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h)
    const hue = Math.abs(h) % 360
    return `linear-gradient(135deg, hsl(${hue},55%,16%) 0%, hsl(${(hue + 50) % 360},45%,10%) 100%)`
}

export function GroupCard({ group, priority, locale = DEFAULT_LOCALE }: { group: WPGroup; priority?: boolean; locale?: Locale }) {
    const txt = TEXTOS_CARTAO[locale === DEFAULT_LOCALE ? 'pt' : 'en']
    const image = getWPImage(group._embedded, group.featured_image_url)
    const name = stripHtml(group.title.rendered)
    const acf = group.acf ?? {}
    const debutYear = getYear(acf.debut_date)
    const generation = getGeneration(debutYear)
    const memberCount = acf.members?.length ?? 0
    const type = acf.type ? (TYPE_PT[acf.type] ?? acf.type) : ''
    const isInactive = acf.active === false

    return (
        <Link
            href={`/groups/${group.slug}`}
            className="group grid grid-cols-[76px_minmax(0,1fr)] overflow-hidden border border-border/70 bg-background transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-foreground/30 hover:bg-surface/50 sm:block"
            style={{ borderTopColor: acf.color || undefined }}
        >
            <div className="relative aspect-square overflow-hidden bg-surface">
                {image ? (
                    <Image src={image.src} alt={image.alt || name} fill priority={priority}
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                        sizes="(max-width: 640px) 76px, (max-width: 1024px) 33vw, 20vw" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center"
                        style={{ background: acf.color ? `linear-gradient(135deg, ${acf.color}33, ${acf.color}11)` : nameToGradient(name) }}>
                        {acf.color ? (
                            <span className="font-black text-[30px] leading-none sm:text-[48px]" style={{ color: acf.color }}>{name[0]}</span>
                        ) : (
                            <Users size={30} className="text-white/15" />
                        )}
                    </div>
                )}
                <div className="absolute inset-0 hidden bg-linear-to-t from-black/75 via-black/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:block" />
                {isInactive && (
                    <span className="absolute right-1.5 top-1.5 bg-black/70 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/80 sm:right-2 sm:top-2 sm:text-[10px]">
                        {txt.ended}
                    </span>
                )}
                {!isInactive && estaEmAlta(acf.noticias_14d) && (
                    <span className="absolute left-1.5 top-1.5 bg-accent-a11y px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white sm:left-2 sm:top-2 sm:text-[10px]">
                        {txt.hot}
                    </span>
                )}
                {memberCount > 0 && (
                    <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white sm:bottom-2 sm:left-2 sm:text-[10px]">
                        <Users size={10} aria-hidden="true" />
                        {memberCount}
                    </span>
                )}
                <div className="absolute inset-x-3 bottom-3 hidden translate-y-1 font-mono text-[10px] uppercase tracking-[0.06em] text-white/80 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:block">
                    {[acf.name_hangul, debutYear && txt.since(debutYear)].filter(Boolean).join(' · ')}
                </div>
            </div>
            <div className="flex min-w-0 flex-col justify-center px-3 py-2.5 sm:block sm:min-h-[94px] sm:px-3 sm:py-3">
                <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[15px] font-bold leading-tight text-foreground transition-colors group-hover:text-accent">
                        {name}
                    </span>
                    {acf.name_hangul && (
                        <span className="shrink-0 font-mono text-[10px] text-muted sm:hidden">{acf.name_hangul}</span>
                    )}
                </div>
                <div className="mt-1 truncate font-mono text-[10px] uppercase tracking-[0.04em] text-muted">
                    {[type, debutYear].filter(Boolean).join(' · ')}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {generation && (
                        <span
                            title={generation.label}
                            className={`border px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.04em] ${generation.className}`}
                        >
                            {generation.shortLabel}
                        </span>
                    )}
                    {memberCount > 0 && (
                        <span className="hidden border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-muted sm:inline-block">
                            {memberCount} {memberCount === 1 ? 'integrante' : 'integrantes'}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    )
}
