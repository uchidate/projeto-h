import { defaultCatalogLanguages } from '@/components/features/LocalizedCatalog'
import { urlPublica } from '@/lib/i18n/url-publica'
import { BuscaRecolhivel } from '@/components/ui/BuscaRecolhivel'
import { Fragment } from 'react'
import type { Metadata } from 'next'
import Link from '@/components/i18n/LocalizedLink'
import { Building2, Star, ArrowUpDown, SlidersHorizontal } from 'lucide-react'
import { getAgencies } from '@/lib/wordpress/agencies'
import { getArtists } from '@/lib/wordpress/artists'
import { getAllGroups } from '@/lib/wordpress/groups'
import { compartilhamento } from '@/lib/constants/site'
import { stripHtml } from '@/lib/utils'
import { JsonLd } from '@/components/seo/JsonLd'
import { ResponsiveFilterBar } from '@/components/ui/ResponsiveFilterBar'
import { AdSlotInline } from '@/components/ui/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import type { WPArtist, WPGroup } from '@/lib/wordpress/types'
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd'
import { QuizWidget } from '@/components/ui/QuizWidget'
import { BIG4_SLUGS } from './lista/comum'
import { BlockHeader } from '@/components/blocks/BlockHeader'
import { AgencyCard } from './lista/AgencyCard'

const AGENCY_DESCRIPTION = 'Conheça as principais agências de entretenimento coreanas — HYBE, SM, YG, JYP e muito mais.'

type RawSearchParams = { search?: string | string[]; type?: string | string[]; sortBy?: string | string[] }

type SearchParams = Promise<RawSearchParams>

function firstParam(value: string | string[] | undefined) {
    return Array.isArray(value) ? value[0] : value
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
    const raw = await searchParams
    const hasFilters = Boolean(firstParam(raw.search)?.trim() || firstParam(raw.type) || firstParam(raw.sortBy))
    const languages = hasFilters ? undefined : await defaultCatalogLanguages('agencies')

    return {
        title: 'Agências K-Pop',
        description: AGENCY_DESCRIPTION,
        alternates: { canonical: urlPublica('/agencies'), ...(languages ? { languages } : {}) },
        robots: hasFilters ? { index: false, follow: true } : undefined,
        ...compartilhamento({
            titulo: 'Agências K-Pop',
            descricao: 'As maiores agências de entretenimento da Coreia do Sul.',
            caminho: '/agencies',
        }),
    }
}

export default async function AgenciesPage({ searchParams }: { searchParams: SearchParams }) {
    const raw = await searchParams
    const search = firstParam(raw.search)?.trim() || undefined
    const rawType = firstParam(raw.type)
    const rawSort = firstParam(raw.sortBy)
    const type = rawType === 'big4' || rawType === 'mid' || rawType === 'subsidiary' ? rawType : 'all'
    const sortBy = rawSort === 'name' || rawSort === 'founded' ? rawSort : 'roster'

    const [agenciesResult, artistsResult, groupsResult] = await Promise.allSettled([
        getAgencies({ perPage: 100, orderby: 'title', order: 'asc', search }),
        getArtists({ perPage: 100, orderby: 'date', order: 'desc' }),
        getAllGroups({ orderby: 'date', order: 'desc' }),
    ])
    const agencies = agenciesResult.status === 'fulfilled' ? agenciesResult.value.items : []
    const artists = artistsResult.status === 'fulfilled' ? artistsResult.value.items : []
    const groups = groupsResult.status === 'fulfilled' ? groupsResult.value : []

    const artistsByAgency = new Map<number, WPArtist[]>()
    const groupsByAgency = new Map<number, WPGroup[]>()
    artists.forEach(artist => {
        const id = artist.acf?.agency
        if (!id) return
        artistsByAgency.set(id, [...(artistsByAgency.get(id) ?? []), artist])
    })
    groups.forEach(group => {
        const id = group.acf?.agency
        if (!id) return
        groupsByAgency.set(id, [...(groupsByAgency.get(id) ?? []), group])
    })

    // Filter by type
    const filtered = agencies.filter(a => {
        if (type === 'big4') return BIG4_SLUGS.has(a.slug)
        if (type === 'subsidiary') return a.agency_type === 'subsidiary'
        if (type === 'mid') return !BIG4_SLUGS.has(a.slug) && a.agency_type !== 'subsidiary'
        return true
    })

    // Sort
    const sorted = [...filtered].sort((a, b) => {
        if (sortBy === 'name') return stripHtml(a.title.rendered).localeCompare(stripHtml(b.title.rendered))
        if (sortBy === 'founded') {
            const ay = a.acf?.founded_year ?? 9999
            const by_ = b.acf?.founded_year ?? 9999
            return ay - by_
        }
        // roster (default): Big 4 first, then by roster size
        const aBig4 = BIG4_SLUGS.has(a.slug) ? 1 : 0
        const bBig4 = BIG4_SLUGS.has(b.slug) ? 1 : 0
        if (bBig4 !== aBig4) return bBig4 - aBig4
        const aTotal = a.acf?.artists_count ?? 0
        const bTotal = b.acf?.artists_count ?? 0
        if (bTotal !== aTotal) return bTotal - aTotal
        return stripHtml(a.title.rendered).localeCompare(stripHtml(b.title.rendered))
    })

    const big4 = sorted.filter(a => BIG4_SLUGS.has(a.slug))
    const rest = sorted.filter(a => !BIG4_SLUGS.has(a.slug))

    const buildHref = (overrides: Record<string, string>) => {
        const params = new URLSearchParams()
        if (search) params.set('search', search)
        if (type !== 'all') params.set('type', type)
        if (sortBy !== 'roster') params.set('sortBy', sortBy)
        Object.entries(overrides).forEach(([k, v]) => {
            if (!v || v === 'all' || (k === 'sortBy' && v === 'roster')) params.delete(k)
            else params.set(k, v)
        })
        const q = params.toString()
        return q ? `/agencies?${q}` : '/agencies'
    }

    const searchLabel = search ? `“${search}”` : undefined
    const typeLabel = type === 'big4' ? 'Big 4' : type === 'mid' ? 'Mid & Indie' : type === 'subsidiary' ? 'Subsidiárias' : undefined
    const sortLabel = sortBy === 'name' ? 'A-Z' : sortBy === 'founded' ? 'Fundação' : undefined
    const activeLabel = [searchLabel, typeLabel, sortLabel].filter(Boolean).join(', ') || undefined

    const chipClass = (active: boolean) =>
        `h-8 shrink-0 rounded-md px-3 text-[12px] font-bold transition-colors ${
            active ? 'bg-foreground text-background' : 'text-muted hover:bg-surface hover:text-foreground'
        }`

    return (
        <>
            <BreadcrumbJsonLd items={[{ name: 'Agências', path: '/agencies' }]} />
            <JsonLd data={{
                '@context': 'https://schema.org',
                '@type': 'CollectionPage',
                name: 'Agências K-Pop',
                url: urlPublica('/agencies'),
                description: 'As principais agências de entretenimento coreanas.',
                mainEntity: {
                    '@type': 'ItemList',
                    numberOfItems: sorted.length,
                    itemListElement: sorted.map((agency, index) => ({
                        '@type': 'ListItem',
                        position: index + 1,
                        name: stripHtml(agency.title.rendered),
                        url: urlPublica(`/agencies/${agency.slug}`),
                    })),
                },
            }} />

            {/* ── Filter bar ──────────────────────────────────── */}
            <ResponsiveFilterBar label={activeLabel ? `Filtros: ${activeLabel}` : 'Filtros'} value={activeLabel}>
                <div className="space-y-3 lg:flex lg:w-full lg:items-center lg:gap-4 lg:space-y-0">
                    {/* Tipo */}
                    <div className="flex shrink-0 items-center gap-1.5">
                        <span className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                            <SlidersHorizontal className="h-3 w-3" />
                            Tipo
                        </span>
                        <nav aria-label="Filtrar por tipo de agência" className="flex items-center gap-1 rounded-md bg-surface p-1">
                            <Link href={buildHref({ type: 'all' })} aria-current={type === 'all' ? 'page' : undefined} className={chipClass(type === 'all')}>Todas</Link>
                            <Link href={buildHref({ type: 'big4' })} aria-current={type === 'big4' ? 'page' : undefined} className={chipClass(type === 'big4')}>
                                Big 4 <Star size={10} className="inline ml-0.5 mb-0.5" />
                            </Link>
                            <Link href={buildHref({ type: 'mid' })} aria-current={type === 'mid' ? 'page' : undefined} className={chipClass(type === 'mid')}>Mid & Indie</Link>
                            <Link href={buildHref({ type: 'subsidiary' })} aria-current={type === 'subsidiary' ? 'page' : undefined} className={chipClass(type === 'subsidiary')}>Subsidiárias</Link>
                        </nav>
                    </div>

                    <div className="hidden lg:block h-5 w-px bg-border/50" />

                    {/* Ordenação */}
                    <div className="flex shrink-0 items-center gap-1.5">
                        <span className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                            <ArrowUpDown className="h-3 w-3" />
                            Ordenar
                        </span>
                        <nav aria-label="Ordenar agências" className="flex items-center gap-1 rounded-md bg-surface p-1">
                            <Link href={buildHref({ sortBy: 'roster' })} aria-current={sortBy === 'roster' ? 'page' : undefined} className={chipClass(sortBy === 'roster')}>Elenco</Link>
                            <Link href={buildHref({ sortBy: 'name' })} aria-current={sortBy === 'name' ? 'page' : undefined} className={chipClass(sortBy === 'name')}>A–Z</Link>
                            <Link href={buildHref({ sortBy: 'founded' })} aria-current={sortBy === 'founded' ? 'page' : undefined} className={chipClass(sortBy === 'founded')}>Fundação</Link>
                        </nav>
                    </div>

                    {activeLabel && (
                        <Link href="/agencies" className="ml-auto shrink-0 font-mono text-[11px] text-muted underline underline-offset-2 hover:text-foreground">
                            Limpar
                        </Link>
                    )}
                </div>
            </ResponsiveFilterBar>

            {/* ── Header ──────────────────────────────────────── */}
            <div className="relative z-10 border-b border-border/40 max-sm:has-[button[aria-expanded=false]]:-mb-12 max-sm:has-[button[aria-expanded=false]]:border-0 max-sm:has-[button[aria-expanded=false]]:pointer-events-none max-sm:[&_button]:pointer-events-auto">
                <div className="page-wrap flex flex-wrap items-center justify-end gap-2 py-2 sm:block sm:py-10">
                    <div className="max-sm:sr-only sm:mt-4">
                        <p className="font-mono text-[11px] text-muted uppercase tracking-[0.06em] mb-1 max-sm:hidden">Entretenimento</p>
                        <h1 className="font-serif text-[26px] sm:text-[44px] font-bold leading-none">
                            Agências<span className="max-sm:sr-only"> K-Pop</span><span className="text-accent">.</span>
                        </h1>
                        <p className="text-[14px] text-muted mt-2 max-w-lg max-sm:hidden">
                            As empresas por trás dos maiores artistas e grupos da Coreia do Sul — das Big 4 às independentes.
                        </p>
                    </div>
                    <BuscaRecolhivel rotulo="Buscar agência" aberta={Boolean(search)} className="min-w-0 sm:block">
                    <div className="flex min-w-0 flex-col gap-3 sm:mt-5 sm:flex-row sm:items-center">
                        <form method="get" action="/agencies" className="flex gap-2">
                            {type && type !== 'all' && <input type="hidden" name="type" value={type} />}
                            {sortBy && sortBy !== 'roster' && <input type="hidden" name="sortBy" value={sortBy} />}
                            <label htmlFor="agency-search" className="sr-only">Buscar agência</label>
                            <input
                                id="agency-search"
                                type="search"
                                name="search"
                                defaultValue={search}
                                placeholder="Buscar agência..."
                                className="h-10 w-full min-w-0 max-w-xs max-sm:max-w-none sm:h-9 rounded-md border border-border bg-surface px-3 text-[13px] placeholder:text-muted/60 focus:border-foreground focus:outline-hidden"
                            />
                            <button type="submit" className="h-9 shrink-0 rounded-md bg-foreground px-3 text-[12px] font-bold text-background max-sm:sr-only">Buscar</button>
                        </form>
                        {sorted.length > 0 && (
                            <p className="shrink-0 font-mono text-[11px] text-muted max-sm:sr-only" aria-live="polite">
                                {sorted.length} {sorted.length === 1 ? 'agência encontrada' : 'agências encontradas'}
                            </p>
                        )}
                    </div>
                    </BuscaRecolhivel>
                </div>
            </div>

            <div className="flex flex-col">
            {!search && type === 'all' && sortBy === 'roster' && (
                <div className="page-wrap pt-6 max-sm:order-last max-sm:pb-8 max-sm:pt-0">
                    <QuizWidget category="k-pop" title="Sabe de qual agência é cada grupo?" description="Teste seu conhecimento sobre as empresas do K-Pop" />
                </div>
            )}

            {/* ── Content ─────────────────────────────────────── */}
            <div className="page-wrap space-y-10 py-4 sm:py-8">
                {sorted.length === 0 ? (
                    <div className="flex flex-col items-center py-20 text-center">
                        <Building2 size={48} className="text-muted/20 mb-4" />
                        <p className="text-[16px] font-bold mb-1">Nenhuma agência encontrada</p>
                        <p className="text-[13px] text-muted">
                            {search ? <>Não encontramos resultados para “{search}”.</> : 'Tente remover os filtros selecionados.'}
                        </p>
                        <Link href="/agencies" className="mt-5 rounded-md border border-border px-4 py-2 text-[12px] font-bold hover:border-foreground">
                            Ver todas as agências
                        </Link>
                    </div>
                ) : (
                    <>
                        {big4.length > 0 && type !== 'mid' && (
                            <section>
                                <BlockHeader size="sm" eyebrow="As maiores" title={<>Big 4 <Star size={14} className="inline text-accent" fill="currentColor" /></>} />
                                <div className="grid grid-cols-2 gap-2 max-sm:[&_p]:hidden sm:gap-4 lg:grid-cols-4">
                                    {big4.map(agency => (
                                        <AgencyCard
                                            key={agency.id}
                                            agency={agency}
                                            agencyGroups={groupsByAgency.get(agency.id) ?? []}
                                            agencyArtists={artistsByAgency.get(agency.id) ?? []}
                                            featured
                                        />
                                    ))}
                                </div>
                            </section>
                        )}

                        {ADSENSE.slots.inline && big4.length > 0 && rest.length > 0 && (
                            <AdSlotInline slot={ADSENSE.slots.inline} layout="feed" analyticsPlacement="agencies_feed" />
                        )}

                        {rest.length > 0 && (
                            <section>
                                {big4.length > 0 && type !== 'mid' && <BlockHeader size="sm" tone="muted" eyebrow="Além das Big 4" title="Outras agências" />}
                                {type === 'mid' && <BlockHeader size="sm" tone="muted" eyebrow="Mid & Independentes" title={`${rest.length} agências`} />}
                                {type === 'subsidiary' && <BlockHeader size="sm" tone="muted" eyebrow="Selos e empresas vinculadas" title={`${rest.length} subsidiárias`} />}
                                {/* Grade cortada em duas, com anúncio entre elas.
                                    Medido em 2026-09-17: esta página tem 23.000px de rolagem
                                    no celular e não tinha anúncio nenhum. Cortar a grade (em
                                    vez de inserir no meio dela) evita fileira pela metade. */}
                                {(() => {
                                    // A cada 24 subsidiárias. Um corte só deixava 2 anúncios em 27 telas;
                                    // a cada 12 eram 8, demais (dono, 2026-12-04).
                                    const CORTE = 24
                                    const blocos: typeof rest[] = []
                                    if (ADSENSE.slots.inline) for (let i = 0; i < rest.length; i += CORTE) blocos.push(rest.slice(i, i + CORTE))
                                    else blocos.push(rest)
                                    return blocos.map((bloco, indice) => (
                                        <Fragment key={`subsidiarias-${indice}`}>
                                            {indice > 0 && (
                                                <div className="my-6">
                                                    <AdSlotInline slot={ADSENSE.slots.inline} layout="feed" analyticsPlacement="agencies_grid" />
                                                </div>
                                            )}
                                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                                                {bloco.map(agency => (
                                                    <AgencyCard
                                                        key={agency.id}
                                                        agency={agency}
                                                        agencyGroups={groupsByAgency.get(agency.id) ?? []}
                                                        agencyArtists={artistsByAgency.get(agency.id) ?? []}
                                                        featured={false}
                                                    />
                                                ))}
                                            </div>
                                        </Fragment>
                                    ))
                                })()}
                            </section>
                        )}
                    </>
                )}
            </div>
            </div>
        </>
    )
}
