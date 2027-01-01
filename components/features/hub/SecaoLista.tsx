import type { Hub } from './modelo'
import { Fragment } from 'react'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { SectionTitleBar } from '@/components/ui/SectionTitleBar'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProductionCard } from '@/components/productions/ProductionCard'
import { ArtistCard } from '@/components/artists/ArtistCard'
import { AdSlotInline } from '@/components/ui/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'

/** Seção do guia: Lista. */
export function SecaoLista({ f }: { f: Hub }) {
    const { artists, baseUrl, buildPageHref, displayCount, groups, hasActiveFilter, hub, kindLabel, listaTitulo, page, productions, semLista, total, totalPages } = f
    return (
        <>
        {!semLista && <section>
            <SectionTitleBar
                eyebrow={listaTitulo?.eyebrow ?? `${total} ${kindLabel}`}
                title={listaTitulo?.title ?? (page > 1 ? `Explorar — página ${page}` : 'Explorar')}
                action={
                    hasActiveFilter
                        ? <Link href={baseUrl} className="text-[10px] font-mono font-black uppercase tracking-widest text-muted hover:text-accent transition-colors">Limpar ×</Link>
                        : undefined
                }
            />

            {/* Sem anúncio entre o título e a primeira fileira: ele empurrava o conteúdo que a pessoa veio ver. O primeiro entra depois de 12 cartões (abaixo). */}
            {displayCount === 0 ? (
                <EmptyState description="Nenhum resultado encontrado." layout="compact" className="border border-border bg-surface" />
            ) : (
                (() => {
                // Cards montados numa lista só, e a grade cortada a cada 12 com um
                // anúncio entre os pedaços. Medido em 2026-09-18: guias têm ~11.000px
                // de rolagem no celular e só um anúncio, no topo. Cortar a grade (em
                // vez de inserir no meio) evita fileira pela metade.
                // As primeiras cartas ficam acima da dobra em qualquer breakpoint
                // (a grade vai de 2 a 6 colunas): sem priority, o next/image
                // atrasa o fetch delas até o IntersectionObserver disparar, e a
                // carta que vira o LCP da página fica esperando à toa.
                const ACIMA_DA_DOBRA = 6
                const cards = [
                    ...(hub.kind === 'productions' ? (productions ?? []).map((p, i) => <ProductionCard key={p.id} production={p} priority={i < ACIMA_DA_DOBRA} />) : []),
                    ...(hub.kind === 'artists' ? (artists ?? []).map((a, i) => <ArtistCard key={a.id} artist={a} priority={i < ACIMA_DA_DOBRA} />) : []),
                    ...(hub.kind === 'groups' ? (groups ?? []).map((g, i) => (
                        <Link key={g.id} href={`/groups/${g.slug}`} className="group block">
                            <div className="relative aspect-4/5 overflow-hidden bg-surface">
                                {g.featured_image_url ? (
                                    <Image src={g.featured_image_url} alt={g.title.rendered} fill priority={i < ACIMA_DA_DOBRA} fetchPriority={i < ACIMA_DA_DOBRA ? 'high' : undefined} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]" />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-3xl font-black text-muted/20">{g.title.rendered[0]}</div>
                                )}
                            </div>
                            <div className="py-2 border-b border-border/50">
                                <h3 className="truncate text-[13px] font-bold text-foreground group-hover:text-accent transition-colors">{g.title.rendered}</h3>
                            </div>
                        </Link>
                    )) : []),
                ]
                const PEDACO = 12
                const pedacos: typeof cards[] = []
                for (let i = 0; i < cards.length; i += PEDACO) pedacos.push(cards.slice(i, i + PEDACO))
                return pedacos.map((pedaco, indice) => (
                    <Fragment key={`pedaco-${indice}`}>
                        {indice > 0 && ADSENSE.slots.inline && (
                            <div className="my-6">
                                <AdSlotInline slot={ADSENSE.slots.inline} layout="feed" analyticsPlacement="hub_grid" />
                            </div>
                        )}
                        <div className={`grid ${hub.kind === 'productions' ? 'grid-cols-3' : 'grid-cols-2'} sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3`}>
                            {pedaco}
                        </div>
                    </Fragment>
                ))
                })()
            )}

            {totalPages > 1 && (
                <nav className="mt-8 flex items-center justify-center gap-1" aria-label="Paginação">
                    {page > 1 && (
                        <Link href={buildPageHref(page - 1)}
                            className="px-3 py-2 text-[12px] font-semibold border border-border text-muted hover:border-foreground hover:text-foreground transition-colors">
                            ← Anterior
                        </Link>
                    )}
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                        // Show pages around current
                        let p: number
                        if (totalPages <= 7) {
                            p = i + 1
                        } else if (page <= 4) {
                            p = i + 1
                        } else if (page >= totalPages - 3) {
                            p = totalPages - 6 + i
                        } else {
                            p = page - 3 + i
                        }
                        return (
                            <Link key={p} href={buildPageHref(p)}
                                aria-current={p === page ? 'page' : undefined}
                                className={`px-3 py-2 text-[12px] font-semibold transition-colors ${
                                    p === page
                                        ? 'bg-foreground text-background'
                                        : 'border border-border text-muted hover:border-foreground hover:text-foreground'
                                }`}>
                                {p}
                            </Link>
                        )
                    })}
                    {page < totalPages && (
                        <Link href={buildPageHref(page + 1)}
                            className="px-3 py-2 text-[12px] font-semibold border border-border text-muted hover:border-foreground hover:text-foreground transition-colors">
                            Próxima →
                        </Link>
                    )}
                </nav>
            )}
        </section>}
        </>
    )
}
