import Link from '@/components/i18n/LocalizedLink'
import { EM_ALTA_QTD, PRODUCOES_POR_PAGINA } from '@/lib/constants/em-alta'
import { BuscaRecolhivel } from '@/components/ui/BuscaRecolhivel'
import { stripHtml } from '@/lib/utils'
import { DestaqueListagem } from '@/components/ui/DestaqueListagem'
import { chipListagem, marcaSecao } from '@/lib/ui/listagem'
import { Fragment } from 'react'
import Image from 'next/image'
import { Film } from 'lucide-react'
import { formatNumber } from '@/lib/i18n/format'
import { getTranslations } from 'next-intl/server'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'
import { getWPImage } from '@/lib/utils'
import { ContinueDeOndeParou } from '@/components/artists/lista/ContinueDeOndeParou'
import type { WPProduction, WPTerm } from '@/lib/wordpress/types'
import { SearchInput } from '@/components/ui/SearchInput'
import { Pagination } from '@/components/ui/Pagination'
import { AdSlotInline } from '@/components/ui/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import { ProductionsFilterSelects } from '@/components/productions/ProductionsFilterSelects'
import { ProductionCard } from '@/components/productions/ProductionCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { RastreioDeFiltros } from '@/components/analytics/RastreioDeFiltros'
import { ShopRelatedSection } from '@/components/ui/ShopRelatedSection'
import { QuizWidget } from '@/components/ui/QuizWidget'
import type { StoreProduct } from '@/lib/wordpress/store'
import { formatarNota } from '@/lib/productions/nota'

interface GeneroResumo { slug: string; nome: string; fotos: WPProduction[] }

interface Props {
    productions: WPProduction[]
    total: number
    totalPages: number
    genres: WPTerm[]
    platforms: WPTerm[]
    currentPage: number
    currentGenre?: string
    currentPlatform?: string
    currentType?: string
    currentOrder?: string
    search?: string
    emAlta?: WPProduction[]
    plataformasTop?: WPTerm[]
    generosTop?: GeneroResumo[]
    shopProducts?: StoreProduct[]
    locale?: Locale
}

const SERIF = 'font-[family-name:var(--font-playfair)]'
const H2 = `${SERIF} ${marcaSecao} text-[22px] font-semibold leading-tight sm:text-[32px]`
const TIPOS = ['drama', 'movie', 'special', 'variety'] as const

const aba = (ativo: boolean) =>
    `flex h-11 shrink-0 items-center border-b-2 text-[14px] font-semibold transition-colors ${ativo ? 'border-accent text-accent' : 'border-transparent text-foreground-subtle hover:text-foreground'}`

export async function ProductionsPage({ locale = DEFAULT_LOCALE,
    productions, total, totalPages, genres, platforms,
    currentPage, currentGenre, currentPlatform, currentType, currentOrder = 'trending', search,
    emAlta = [], plataformasTop = [], generosTop = [], shopProducts = [],
}: Props) {
    const t = await getTranslations({ locale, namespace: 'client.productionsLista' })
    const emPt = locale === DEFAULT_LOCALE
    const genreMap = Object.fromEntries(genres.map(g => [g.id, g.name]))
    const numero = (n: number) => formatNumber(n, undefined, locale)
    // Faixas de descoberta só na página inicial sem filtro: com busca ou filtro o leitor já sabe o que quer.
    const inicio = currentPage === 1 && !search && !currentType && !currentGenre && !currentPlatform && currentOrder === 'trending'

    function buildHref(overrides: Record<string, string | undefined> = {}) {
        const params = new URLSearchParams()
        const next = { genre: currentGenre, platform: currentPlatform, type: currentType, order: currentOrder, search, ...overrides }
        if (next.type) params.set('type', next.type)
        if (next.genre) params.set('genre', next.genre)
        if (next.platform) params.set('platform', next.platform)
        if (next.order && next.order !== 'trending') params.set('order', next.order)
        if (next.search) params.set('search', next.search)
        const page = overrides.page
        if (page && page !== '1') params.set('page', page)
        const qs = params.toString()
        return `/productions${qs ? `?${qs}` : ''}`
    }
    // Na página inicial os primeiros já estão em "Em alta": a grade segue dali, sem repetir.
    const grade = inicio && emAlta.length > 0 ? productions.slice(EM_ALTA_QTD) : productions
    const proximaPagina = currentPage < totalPages ? buildHref({ page: String(currentPage + 1) }) : null
    const restantes = Math.max(0, total - currentPage * PRODUCOES_POR_PAGINA)

    return (
        <>
            {/* Chaves iguais ao SearchParams de `ProductionsPage`. */}
            <RastreioDeFiltros listagem="producoes" filtros={['genre', 'platform', 'type', 'order', 'page', 'search']} />

            {/* ── Topo: título, busca e tipo numa faixa só; gênero e plataforma logo abaixo ── */}
            <section className="page-wrap pb-2 pt-3 sm:pt-7" data-bloco="lista-topo">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:flex-nowrap lg:gap-7">
                    <h1 className={`${SERIF} whitespace-nowrap max-sm:sr-only text-[26px] font-bold leading-none sm:text-[44px]`}>
                        {t('heading')}<span className="sr-only">{t('headingSr')}</span><span className="text-accent">.</span>
                        <span className="ml-3.5 font-sans text-[13px] font-semibold text-muted max-sm:hidden sm:text-[14px]">{numero(total)}</span>
                    </h1>
                    <BuscaRecolhivel rotulo={t('searchPlaceholder')} aberta={Boolean(search)} className="min-w-[150px] flex-1 lg:contents">
                        <SearchInput placeholder={t('searchPlaceholder')} current={search} className="!h-11 sm:!h-12 border-border-strong bg-surface lg:!w-full lg:max-w-[560px] lg:flex-1" />
                    </BuscaRecolhivel>
                    <div className="flex gap-2 overflow-x-auto max-sm:order-2 max-sm:-mr-4 max-sm:min-w-0 max-sm:flex-1 max-sm:pr-4 sm:max-lg:-mx-4 sm:max-lg:basis-[calc(100%+2rem)] sm:max-lg:px-4 max-sm:[&>*]:text-[13px] lg:ml-auto lg:overflow-visible" role="group" aria-label={t('typeAria')}>
                        <Link href={buildHref({ type: undefined, genre: undefined, platform: undefined, page: '1' })} className={chipListagem(!currentType)}>{t('all')}</Link>
                        {TIPOS.map(tipo => (
                            <Link key={tipo} href={buildHref({ type: tipo, page: '1' })} className={chipListagem(currentType === tipo)}>{t(`types.${tipo}`)}</Link>
                        ))}
                    </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:[&_select]:h-8 max-sm:[&_select]:max-w-[120px] max-sm:[&_select]:text-[13px] sm:mt-3.5">
                    <ProductionsFilterSelects genres={genres} platforms={platforms} currentGenre={currentGenre} currentPlatform={currentPlatform} />
                </div>
            </section>

            {inicio && <ContinueDeOndeParou apenas="producao" />}

            {inicio && emAlta[0] && (
                <DestaqueListagem formato="capa" href={`/productions/${emAlta[0].slug}`}
                    imagem={emAlta[0].acf?.backdrop_url ? { src: emAlta[0].acf.backdrop_url, alt: '' } : getWPImage(emAlta[0]._embedded, emAlta[0].featured_image_url) ?? undefined}
                    titulo={stripHtml(emAlta[0].title?.rendered ?? String())}
                    meta={[emAlta[0].acf?.year, Number(emAlta[0].acf?.rating) > 0 ? `★ ${formatarNota(emAlta[0].acf?.rating ?? 0, locale)}` : null].filter(Boolean).join(' · ')} />
            )}

            {/* ── Em alta ── */}
            {inicio && emAlta.length > 0 && (
                <section className="page-wrap pt-4 sm:pt-8" data-bloco="lista-em-alta">
                    <h2 className={H2}>{t('trending')}</h2>
                    <ul className="-mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 lg:grid-cols-10 lg:gap-4">
                        {emAlta.slice(0, EM_ALTA_QTD).map((p, i) => (
                            <li key={p.id} className={`relative w-[110px] shrink-0 sm:w-auto ${i === 0 ? 'max-sm:hidden' : ''}`} data-posicao={i + 1}>
                                <ProductionCard production={p} priority={i < 3} genreMap={genreMap} sizes="(max-width: 640px) 110px, (max-width: 1024px) 25vw, 12vw" />
                                <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 aspect-2/3 bg-linear-to-b from-black/45 via-transparent via-25% to-transparent" />
                                <span aria-hidden className={`pointer-events-none absolute left-2 top-1 ${SERIF} text-[34px] font-bold leading-none text-transparent sm:left-2.5 sm:text-[40px]`} style={{ WebkitTextStroke: '1.2px rgba(255,255,255,.95)', filter: 'drop-shadow(0 1px 4px rgba(0,0,0,.7))' }}>{String(i + 1).padStart(2, '0')}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            {inicio && ADSENSE.slots.leaderboard && <div className="page-wrap pt-7 max-sm:hidden"><AdSlotInline slot={ADSENSE.slots.leaderboard} layout="topo" analyticsPlacement="productions_leaderboard" mediaQuery="(min-width: 640px)" /></div>}
            {/* Celular: um anúncio só nesta posição (dono, 2026-12-04); sem preenchimento o bloco some inteiro. */}
            {inicio && ADSENSE.slots.inline && <div className="page-wrap sm:hidden"><AdSlotInline slot={ADSENSE.slots.inline} layout="feed" analyticsPlacement="productions_celular" mediaQuery="(max-width: 639px)" /></div>}

            {/* ── Onde assistir ── */}
            {inicio && plataformasTop.length > 0 && (
                <section className="page-wrap pt-10" data-bloco="lista-plataformas">
                    <h2 className={H2}>{t('whereToWatch')}</h2>
                    <ul className="-mx-4 mt-4 flex gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6 lg:gap-3">
                        {plataformasTop.slice(0, 6).map(pl => (
                            <li key={pl.id} className="shrink-0 sm:shrink">
                                <Link href={buildHref({ platform: pl.slug, page: '1' })} className="touch-target flex h-12 items-center border border-border-strong bg-surface px-4 text-[15px] font-extrabold transition-colors hover:border-accent/60 sm:h-auto sm:flex-col sm:items-start sm:gap-1.5 sm:px-3.5 sm:py-4 sm:text-[17px]">
                                    {pl.name}
                                    <span className="hidden text-[12px] font-semibold text-accent sm:inline">{t('seeTitles')}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* ── Explore por gênero ── */}
            {inicio && generosTop.length > 0 && (
                <section className="page-wrap pt-10" data-bloco="lista-generos">
                    <h2 className={H2}>{t('exploreByGenre')}</h2>
                    {/* No celular, uma faixa deslizável: em três linhas o bloco tomava uma tela inteira antes da lista. */}
                    <ul className="-mx-4 mt-4 flex gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3 lg:gap-4">
                        {generosTop.map(gn => (
                            <li key={gn.slug} className="w-[44%] shrink-0 sm:w-auto">
                                <Link href={buildHref({ genre: gn.slug, page: '1' })} className="flex flex-col gap-2.5 border border-border-strong bg-surface p-2.5 transition-colors hover:border-accent/60 lg:flex-row lg:items-center lg:gap-4 lg:p-3.5">
                                    <span className="flex gap-1 lg:gap-1.5">
                                        {gn.fotos.slice(0, 3).map(p => {
                                            const foto = getWPImage(p._embedded, p.featured_image_url)
                                            return (
                                                <span key={p.id} className="relative aspect-2/3 flex-1 overflow-hidden bg-background lg:h-[84px] lg:w-14 lg:flex-none">
                                                    {foto && <Image src={foto.src} alt="" fill sizes="56px" className="object-cover" />}
                                                </span>
                                            )
                                        })}
                                    </span>
                                    <span>
                                        <span className={`${SERIF} block text-[18px] font-semibold lg:text-[22px]`}>{gn.nome}</span>
                                        <span className="mt-1 hidden text-[12px] font-semibold text-accent lg:block">{t('seeGenre')}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* ── Todas as produções ── */}
            <section className="page-wrap pt-10" data-bloco="lista-todas">
                <div className="flex flex-col gap-1 border-b border-border sm:flex-row sm:items-end sm:justify-between">
                    <h2 className={`${H2} sm:order-2 sm:pb-3`}>{t('allProductions')}</h2>
                    <div className="-mx-4 flex gap-6 overflow-x-auto px-4 sm:order-1 sm:mx-0 sm:px-0" role="group" aria-label={t('sortAria')}>
                        <Link href={buildHref({ order: 'trending', page: '1' })} className={aba(currentOrder === 'trending')}>{t('trending')}</Link>
                        <Link href={buildHref({ order: 'recent', page: '1' })} className={aba(currentOrder === 'recent')}>{t('recent')}</Link>
                        <Link href={buildHref({ order: 'az', page: '1' })} className={aba(currentOrder === 'az')}>A–Z</Link>
                    </div>
                </div>
                <div className="py-6 sm:py-7">
                    {grade.length === 0 ? (
                        <EmptyState
                            icon={<Film size={48} />}
                            title={t('emptyTitle')}
                            description={search ? t('emptySearch', { query: search }) : t('emptyNone')}
                            actionHref="/productions"
                            actionLabel={t('emptyAction')}
                        />
                    ) : (
                        // Fatias de 12 (divide 2, 3, 4 e 6 colunas) com o anúncio entre elas, fora da grade, para não deixar órfãos.
                        (() => {
                            const CORTE = 12
                            const temAnuncio = !!ADSENSE.slots.inline && grade.length >= CORTE + 6
                            const blocos = temAnuncio ? [grade.slice(0, CORTE), grade.slice(CORTE)] : [grade]
                            let offset = 0
                            return blocos.map((bloco, b) => {
                                const inicioBloco = offset
                                offset += bloco.length
                                return (
                                    <Fragment key={b}>
                                        {/* Só no computador: o anúncio do celular fica mais acima, antes de "Onde assistir". */}
                                        {b > 0 && <div className="my-6 max-sm:hidden"><AdSlotInline slot={ADSENSE.slots.inline!} layout="feed" analyticsPlacement="productions_grid_1" mediaQuery="(min-width: 640px)" /></div>}
                                        <div data-bloco="listagem-producoes" className={`${b > 0 ? 'max-sm:mt-4 ' : ''}grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 xl:grid-cols-6`}>
                                            {bloco.map((p, i) => (
                                                <ProductionCard key={p.id} production={p} priority={!inicio && inicioBloco + i < 2} variant="catalog" genreMap={genreMap} sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 180px" />
                                            ))}
                                        </div>
                                    </Fragment>
                                )
                            })
                        })()
                    )}
                    {proximaPagina && (
                        <div className="mt-8 flex justify-center">
                            <Link href={proximaPagina} className="touch-target inline-flex h-12 items-center border border-accent px-7 text-[15px] font-bold text-accent hover:bg-accent/10">
                                {t('seeMore', { count: restantes })}
                            </Link>
                        </div>
                    )}
                    <Pagination currentPage={currentPage} totalPages={totalPages} buildHref={p => buildHref({ page: String(p) })} />
                </div>
            </section>

            {inicio && emPt && shopProducts.length > 0 && (
                <ShopRelatedSection title={t('merch')} products={shopProducts} verTudoLabel={t('seeStore')} contexto="listagem:producoes" />
            )}

            {inicio && emPt && <QuizWidget category="k-drama" title={t('quizTitle')} description={t('quizText')} />}
        </>
    )
}
