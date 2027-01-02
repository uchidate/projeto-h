import Link from '@/components/i18n/LocalizedLink'
import type { WPPost } from '@/lib/wordpress/types'
import type { ArchiveHub } from '@/lib/guias'
import type { StoreProduct } from '@/lib/wordpress/store'
import type { Locale } from '@/lib/i18n/config'
import { BlogGuiaCard } from '@/components/blog/BlogGuiaCard'
import { ShopRelatedSection } from '@/components/loja/ShopRelatedSection'
import type { MapaDeCategorias, T } from './comum'

interface Props {
    showHero: boolean
    isFiltered: boolean
    order: string | undefined
    tipo: 'guias' | undefined
    currentPage: number
    perenes: WPPost[]
    guias: ArchiveHub[]
    emPt: boolean
    shopProducts: StoreProduct[]
    categoryMap: MapaDeCategorias
    locale: Locale
    t: T
}

/**
 * Descoberta (guias que seguem lidos, guias por gênero, loja): entra depois do primeiro bloco de notícias.
 * Antes vinha acima da lista e, no celular, a primeira notícia da grade só aparecia depois de umas quatro telas.
 */
export function DescobertaDoBlog({ showHero, isFiltered, order, tipo, currentPage, perenes, guias, emPt, shopProducts, categoryMap, locale, t }: Props) {
    return (
        <div className="mb-10">
            {/* Conteúdo-chave: guias que continuam sendo lidos meses depois; quem chega sem saber por onde começar entra por aqui. */}
            {showHero && perenes.length >= 3 && (
                <section data-bloco="blog-comece-por-aqui" className="mt-10 border-t border-border pt-6">
                    <div className="mb-4">
                        <h2 className="font-serif text-[26px] font-semibold leading-tight sm:text-[32px]">{t('startHereTitle')}</h2>
                        <p className="mt-1 text-[14px] text-muted">{t('startHereText')}</p>
                    </div>
                    {/* No celular os 4 cards empilhados passavam de 1.900 px de rolagem; viram uma faixa deslizável. */}
                    <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 items-start gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:items-stretch sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
                        {perenes.slice(0, 4).map(p => (
                            <div key={p.id} className="flex w-[78%] shrink-0 snap-start flex-col sm:w-auto [&>a]:flex-1">
                                <BlogGuiaCard post={p} categoryMap={categoryMap} locale={locale} />
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Guias saíram da navbar e reaparecem aqui, ao lado da intenção
                que já os procurava. Só na primeira página sem filtro: numa
                busca por artigo específico esta faixa seria ruído. */}
            {!isFiltered && !order && !tipo && currentPage === 1 && guias.length > 0 && (
                <section className="mt-10 border-t border-border pt-5">
                    <div className="mb-3 flex items-baseline gap-3">
                        <h2 className="font-mono text-[10px] font-black uppercase tracking-[0.15em] text-foreground/60">
                            {t('guides')}
                        </h2>
                        <Link href="/guias" className="-my-2.5 ml-auto py-2.5 font-mono text-[11px] text-muted transition-colors hover:text-accent">
                            {t('allGuides')}
                        </Link>
                    </div>
                    <div data-bloco="blog-guias" className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
                        {guias.map(hub => (
                            <Link key={hub.slug} href={`/guias/${hub.slug}`}
                                className="group border-t border-border py-3 transition-colors hover:border-accent">
                                <span className="text-[14px] font-bold leading-tight text-foreground transition-colors group-hover:text-accent">
                                    {hub.shortTitle}
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {emPt && showHero && shopProducts.length > 0 && (
                <div className="mt-10">
                    <ShopRelatedSection title="Para sua coleção" products={shopProducts} verTudoLabel="Ver toda a loja" contexto="listagem:blog" />
                </div>
            )}
        </div>
    )
}
