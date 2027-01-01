import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { Calendar, Music2, Star } from 'lucide-react'
import { getAgencies } from '@/lib/wordpress/agencies'
import { getWPImage, stripHtml } from '@/lib/utils'
import { agencyMark, optionalAccent, type CSSVariableProperties } from '@/lib/agencies/presentation'
import type { WPArtist, WPGroup } from '@/lib/wordpress/types'
import { BIG4_SLUGS } from './comum'

type AgencyCardProps = {
    agency: Awaited<ReturnType<typeof getAgencies>>['items'][number]
    agencyGroups: WPGroup[]
    agencyArtists: WPArtist[]
    featured: boolean
}

export function AgencyCard({ agency, agencyGroups, agencyArtists, featured }: AgencyCardProps) {
    const image = getWPImage(agency._embedded, agency.featured_image_url)
    const name = stripHtml(agency.title.rendered)
    const acf = agency.acf ?? {}
    const accentColor = optionalAccent(agency.accent_color)
    const description = stripHtml(agency.excerpt?.rendered ?? '')
    const mark = agencyMark(name)
    const classification = BIG4_SLUGS.has(agency.slug)
        ? 'Big 4'
        : agency.agency_type === 'subsidiary'
            ? 'Subsidiária'
            : agency.agency_type === 'major' ? 'Grande agência' : null

    const roster = [...agencyGroups, ...agencyArtists]
        .map(item => ({
            id: item.id,
            name: stripHtml(item.title.rendered),
            image: getWPImage(item._embedded, item.featured_image_url),
        }))
        .filter(item => item.image)
        .slice(0, featured ? 4 : 5)

    // artists_count was migrated as the full roster total (artists + groups).
    // The arrays above are intentionally only a visual sample for the collage.
    const rosterCount = acf.artists_count ?? (agencyGroups.length + agencyArtists.length)

    const cardStyle: CSSVariableProperties = accentColor
        ? { '--card-ac': accentColor, borderTopColor: 'var(--card-ac)', borderTopWidth: 3 }
        : { borderTopWidth: 3, borderTopColor: 'transparent' }

    return (
        <Link
            href={`/agencies/${agency.slug}`}
            prefetch={false}
            style={cardStyle}
            className="group flex flex-col overflow-hidden border border-border bg-background transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:border-foreground/20 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-(--card-ac,var(--color-foreground)) focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
            <div className={`relative overflow-hidden bg-surface ${featured ? 'h-44 max-sm:h-36' : 'h-36'}`}>
                {roster.length > 0 ? (
                    <div className="absolute inset-0 flex">
                        {roster.map(item => (
                            <div key={item.id} className="relative min-w-0 flex-1 border-r border-black/10 last:border-r-0 overflow-hidden">
                                <Image
                                    src={item.image!.src}
                                    alt={item.name}
                                    fill
                                    className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                                    sizes="120px"
                                />
                            </div>
                        ))}
                    </div>
                ) : image ? (
                    <Image src={image.src} alt={image.alt || name} fill className="object-contain p-8" sizes="420px" />
                ) : (
                    <div
                        className="relative flex h-full w-full items-center justify-center overflow-hidden bg-surface"
                        style={accentColor ? { background: `linear-gradient(135deg, ${accentColor}35, ${accentColor}0d 70%)` } : undefined}
                    >
                        <span className="absolute font-black tracking-[-0.08em] text-[clamp(52px,7vw,84px)] text-foreground/[0.07] transition-transform duration-500 group-hover:scale-105 text-(--card-ac,var(--color-foreground))">
                            {mark}
                        </span>
                        <span className="relative mb-8 border border-foreground/10 bg-background/60 px-3 py-1.5 font-mono text-[11px] font-black tracking-[0.18em] text-foreground/45 backdrop-blur-xs">
                            {mark}
                        </span>
                    </div>
                )}

                <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/20 to-black/10" />
                {classification && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 border border-white/20 bg-black/55 px-2 py-1 font-mono text-[10px] font-black uppercase tracking-[0.12em] text-white/80 backdrop-blur-xs">
                        {classification === 'Big 4' && <Star size={8} fill="currentColor" />}
                        {classification}
                    </span>
                )}
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 max-sm:p-2.5">
                    <div className="min-w-0">
                        <h3 className="text-[14px] sm:truncate sm:text-[17px] font-black leading-tight text-white">{name}</h3>
                        {acf.name_hangul && (
                            <p className="mt-0.5 font-mono text-[10px] text-white/50">{acf.name_hangul}</p>
                        )}
                    </div>
                    {image && roster.length > 0 && (
                        <div className={`relative h-10 w-10 shrink-0 border border-white/20 bg-white/90 overflow-hidden ${featured ? 'max-sm:hidden' : ''}`}>
                            <Image src={image.src} alt="" fill className="object-contain p-1.5" sizes="40px" />
                        </div>
                    )}
                </div>
            </div>

            <div className={`flex flex-1 flex-col p-4 ${featured ? 'max-sm:hidden' : ''}`}>
                {description && (
                    <p className="mb-3 line-clamp-2 text-[12px] leading-relaxed text-muted">{description}</p>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border/40 pt-3 font-mono text-[10px] text-muted">
                    {acf.founded_year && (
                        <span className="flex items-center gap-1.5">
                            <Calendar size={10} /> {acf.founded_year}
                        </span>
                    )}
                    {rosterCount > 0 && (
                        <span className="flex items-center gap-1.5">
                            <Music2 size={10} />
                            {rosterCount} {rosterCount === 1 ? 'nome no elenco' : 'nomes no elenco'}
                        </span>
                    )}
                    {rosterCount === 0 && (
                        <span className="text-muted/40">Sem elenco cadastrado</span>
                    )}
                </div>
            </div>
        </Link>
    )
}
