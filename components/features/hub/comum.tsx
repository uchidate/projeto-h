import Link from '@/components/i18n/LocalizedLink'
import type { ArchiveHub } from '@/lib/guias'
import { serializeJsonLd } from '@/lib/seo/serialize'
import { PRODUCTION_GENRE_MAP, PRODUCTION_PLATFORM_MAP, PRODUCTION_NETWORK_MAP } from '@/lib/guias/hub-maps'

export function JsonLd({ data }: { data: object }) {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
        />
    )
}

export type HubDimension = 'genre' | 'platform' | 'network' | 'year' | null

export function getHubDimension(hub: ArchiveHub): HubDimension {
    if (PRODUCTION_GENRE_MAP[hub.slug]) return 'genre'
    if (PRODUCTION_PLATFORM_MAP[hub.slug]) return 'platform'
    if (PRODUCTION_NETWORK_MAP[hub.slug]) return 'network'
    if (hub.filter.year) return 'year'
    return null
}

export function FilterChip({ label, href, active }: { label: string; href: string; active: boolean }) {
    return (
        <Link
            href={href}
            className={`shrink-0 px-3 py-1.5 text-[12px] font-semibold transition-colors whitespace-nowrap ${
                active
                    ? 'bg-foreground text-background'
                    : 'border border-border text-muted hover:border-foreground hover:text-foreground'
            }`}
        >
            {label}
        </Link>
    )
}

export const TYPE_LABELS: Record<string, string> = {
    drama:   'Série',
    movie:   'Filme',
    special: 'Especial',
    variety: 'Variedade',
}

// Known filter options that are static (don't depend on current page items)
export const KNOWN_YEARS = Array.from({ length: new Date().getFullYear() - 1999 }, (_, i) => String(new Date().getFullYear() - i))
export const KNOWN_TYPES = ['drama', 'movie', 'special', 'variety']
export const KNOWN_PLATFORMS = ['Netflix', 'Disney+', 'Prime Video', 'Apple TV+', 'Globoplay', 'Max', 'Viki', 'WeTV']

/** Tira o parágrafo que só descreve o próprio guia ("Este guia reúne… cadastrados na Portal"): é bastidor, não informação. */
export const textoDoGuia = (intro: string[]) => intro.filter(p => !/^Este guia reúne/i.test(p.trim()))
