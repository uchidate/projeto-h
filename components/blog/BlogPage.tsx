import Link from '@/components/i18n/LocalizedLink'
import { AgendaSecao } from '@/components/agenda/AgendaSecao'
import { ContinueDeOndeParou } from '@/components/artists/lista/ContinueDeOndeParou'
import { BookOpen, Sparkles, ArrowRight } from 'lucide-react'
import type { WPPost, WPTerm } from '@/lib/wordpress/types'
import type { ArchiveHub } from '@/lib/guias'
import { BlogPostCard } from '@/components/blog/BlogPostCard'
import { BlogCompactCard } from '@/components/blog/BlogCompactCard'
import { BlogSidebar } from '@/components/blog/BlogSidebar'
import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import { EmptyState } from '@/components/ui/EmptyState'
import { BlogListaSidebarAd } from '@/components/blog/BlogListaSidebarAd'
import { RastreioDeFiltros } from '@/components/analytics/RastreioDeFiltros'
import { ShopRelatedSection } from '@/components/loja/ShopRelatedSection'
import type { StoreProduct } from '@/lib/wordpress/store'
import type { MarcaDaCategoria } from '@/lib/blog/categoriaLoja'
import { getTranslations } from 'next-intl/server'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'
import { TopoDoBlog } from '@/components/blog/lista/TopoDoBlog'
import { HeroDoBlog } from '@/components/blog/lista/HeroDoBlog'
import { AbasDoBlog } from '@/components/blog/lista/AbasDoBlog'
import { DescobertaDoBlog } from '@/components/blog/lista/DescobertaDoBlog'
import { Pagination } from '@/components/ui/Pagination'
import { formatNumber } from '@/lib/i18n/format'

type Props = {
    posts: WPPost[]
    total: number
    totalPages: number
    categories: WPTerm[]
    currentPage: number
    currentCategory?: string
    currentTag?: string
    currentSearch?: string
    sidebarPosts?: WPPost[]
    guias?: ArchiveHub[]
    /** Candidatos a destaque, do melhor ao pior (o navegador escolhe entre eles). */
    destaques?: WPPost[]
    /** Conteúdo-chave: passa dos 45 dias e continua entre os mais lidos. */
    perenes?: WPPost[]
    order?: string
    /** 'guias': a lista traz só os guias de compra (K-beauty, merch, comida). */
    tipo?: 'guias'
    /** Próximos por interesse, ao lado do destaque. */
    emAlta?: WPPost[]
    shopProducts?: StoreProduct[]
    /** Categoria com loja: marcas com produto e vitrine da própria categoria (ver lib/blog/categoriaLoja). */
    locale?: Locale
    categoriaLoja?: { rotulo: string; categoriaLoja: string; industria?: string; marcas: MarcaDaCategoria[]; produtos: StoreProduct[] }
}

export async function BlogPage({ locale = DEFAULT_LOCALE, posts, total, totalPages, categories, currentPage, currentCategory, currentTag, currentSearch, sidebarPosts: sidebarPostsProp, guias = [], destaques = [], perenes = [], order, tipo, emAlta = [], shopProducts = [], categoriaLoja }: Props) {
    const t = await getTranslations({ locale, namespace: 'client.blogLista' })
    const emPt = locale === DEFAULT_LOCALE
    const categoryMap = Object.fromEntries(categories.map(c => [c.id, { name: c.name, slug: c.slug }]))
    function buildHref(overrides: Record<string, string | undefined> = {}) {
        const params = new URLSearchParams()
        const next = { category: currentCategory, tag: currentTag, search: currentSearch, order, tipo, ...overrides }
        if (next.order) params.set('order', next.order)
        if (next.tipo) params.set('tipo', next.tipo)
        if (next.category) params.set('category', next.category)
        if (next.tag) params.set('tag', next.tag)
        if (next.search) params.set('search', next.search)
        const page = overrides.page
        if (page && page !== '1') params.set('page', page)
        const qs = params.toString()
        return `/blog${qs ? `?${qs}` : ''}`
    }

    const isFiltered = !!(currentCategory || currentTag || currentSearch)
    // Cinco categorias com mais artigos (mais a atual, se estiver fora delas); as demais ficam na lateral.
    const maisUsadas = [...categories].filter(c => c.slug !== 'uncategorized').sort((a, b) => b.count - a.count).slice(0, 5)
    const categoriasChip = currentCategory && !maisUsadas.some(c => c.slug === currentCategory)
        ? [...maisUsadas.slice(0, 4), ...categories.filter(c => c.slug === currentCategory)]
        : maisUsadas
    // A lateral lista só o que os chips do topo não mostram: antes repetia as mesmas categorias, com contagem.
    const idsNosChips = new Set(categoriasChip.map(c => c.id))
    const categoriasForaDosChips = categories.filter(c => c.slug !== 'uncategorized' && !idsNosChips.has(c.id))
    // O destaque padrão é o primeiro candidato (não mais o artigo mais novo); os demais cabem na grade normalmente.
    const hero = destaques[0] ?? posts[0]
    const showHero = !isFiltered && currentPage === 1 && !order && !tipo && !!hero
    /* Ao lado do destaque, "Últimas" traz as 4 notícias mais novas (fora o próprio destaque). Elas
       saem da grade logo abaixo para a mesma matéria não aparecer duas vezes na tela. */
    const ultimas = showHero ? posts.filter(p => p.id !== hero?.id).slice(0, 4) : []
    const idsUltimas = new Set(ultimas.map(p => p.id))
    const rest = posts.filter(p => p.id !== hero?.id && !idsUltimas.has(p.id))
    const currentCategoryLabel = categories.find(c => c.slug === currentCategory)?.name ?? currentCategory

    const gridPosts = showHero ? rest : posts
    /* Célula vazia no fim da linha é aritmética. A grade tem 1, 2 e 3 colunas,
       então só fecha toda linha com um múltiplo de 6. A página traz 12 posts e
       o hero consome um, deixando 11 — que não divide nem por 2 nem por 3, e
       era o buraco visível na primeira página.

       Por isso a página busca 13, não 12: com o hero fora, a grade recebe 12
       exatos na primeira página, e 12 + 1 nas demais. O resto vai para "Mais
       publicações", que já existia para isso e nunca renderizava — `slice(12)`
       de um array de 11 ou 12 é sempre vazio, então o ramo era morto. Numa
       lista de uma coluna o resto não deixa buraco. */
    const CICLO = 6
    const cheios = Math.floor(gridPosts.length / CICLO) * CICLO
    const primaryPosts = gridPosts.slice(0, cheios || gridPosts.length)
    const compactPosts = gridPosts.slice(primaryPosts.length)
    // Com vitrine da categoria, ela entra depois do primeiro bloco de 6 artigos (duas linhas na grade de 3 colunas).
    const vitrineDepois = (categoriaLoja && categoriaLoja.produtos.length >= 4) || showHero ? 6 : primaryPosts.length
    /* O bloco lateral repetia a grade ao lado: os 5 mais recentes, numa
       listagem também ordenada por data — na primeira página o item nº 1 era o
       próprio post do hero. `getSidebarPosts` agora busca a partir do offset da
       página, então já vem com conteúdo posterior ao que está na tela. O filtro
       aqui é a rede de segurança para quando a paginação e o offset divergirem
       (post publicado entre as duas requisições, por exemplo). */
    const visibleIds = new Set(posts.map(p => p.id))
    const sidebarPosts = (sidebarPostsProp ?? posts).filter(p => !visibleIds.has(p.id)).slice(0, 5)


    const temDescoberta = showHero && (perenes.length >= 3 || guias.length > 0 || (emPt && shopProducts.length > 0))

    return (
        <div className="bg-background">
            {/* Chaves iguais ao SearchParams de `BlogPage`. */}
            <RastreioDeFiltros listagem="blog" filtros={['category', 'tag', 'page', 'search', 'order', 'tipo']} />
            <TopoDoBlog currentCategory={currentCategory} currentCategoryLabel={currentCategoryLabel} currentTag={currentTag}
                currentSearch={currentSearch} total={total} tipo={tipo} categoriasChip={categoriasChip} emPt={emPt}
                categoriaLoja={categoriaLoja} locale={locale} t={t} />

            <div className="page-wrap pt-3 pb-16 sm:pt-6">

                {showHero && (
                    <HeroDoBlog hero={hero} destaques={destaques} emAlta={emAlta} ultimas={ultimas} categoryMap={categoryMap} locale={locale} t={t} />
                )}
                {showHero && ADSENSE.slots.leaderboard && (
                    <div className="mt-6"><AdSlotInline slot={ADSENSE.slots.leaderboard} layout="topo" analyticsPlacement="blog_leaderboard" /></div>
                )}
                {/* Depois do anúncio, para não o empurrar; só aparece para quem já abriu alguma página. */}
                {showHero && <div className="mt-8 empty:hidden"><ContinueDeOndeParou preferido="artigo" semMargem /></div>}
                {/* Versão curta; a completa fica no calendário. */}
                {showHero && <div className="mt-8 empty:hidden"><AgendaSecao /></div>}

                {posts.length === 0 ? (
                    <EmptyState
                        icon={<BookOpen size={40} />}
                        title={t('emptyTitle')}
                        description={t('emptyText')}
                        actionHref="/blog"
                        actionLabel={t('emptyAction')}
                        bordered
                        className="py-24"
                    />
                ) : (
                    <div className="mt-10 grid items-stretch gap-10 lg:grid-cols-[minmax(0,1fr)_300px] xl:gap-14">
                        <div className="min-w-0">
                            {!isFiltered && (
                                <AbasDoBlog order={order} tipo={tipo} emPt={emPt} t={t} />
                            )}
                            <div className="flex items-center gap-3 mb-5">
                                <Sparkles size={12} className="text-accent shrink-0" />
                                <p className="font-mono text-[10px] font-black uppercase tracking-[0.15em] text-foreground/60 shrink-0">
                                    {isFiltered ? t('found') : order === 'lidos' ? t('tabMostRead') : tipo === 'guias' ? t('tabBuyingGuides') : t('latestNews')}
                                </p>
                                <div className="flex-1 h-px bg-border" />
                                {isFiltered && (
                                    <Link href="/blog" className="font-mono text-[10px] text-accent hover:underline shrink-0">{t('clearFilter')}</Link>
                                )}
                            </div>

                            {primaryPosts.length > 0 && (
                                <div data-bloco="listagem-blog" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {primaryPosts.slice(0, vitrineDepois).map((p, i) => <BlogPostCard key={p.id} post={p} priority={i < 3} categoryMap={categoryMap} locale={locale} compactoNoCelular={i > 0} />)}
                                </div>
                            )}

                            {temDescoberta && (
                                <DescobertaDoBlog showHero={showHero} isFiltered={isFiltered} order={order} tipo={tipo} currentPage={currentPage}
                                    perenes={perenes} guias={guias} emPt={emPt} shopProducts={shopProducts} categoryMap={categoryMap} locale={locale} t={t} />
                            )}

                            {emPt && categoriaLoja && categoriaLoja.produtos.length >= 4 && primaryPosts.length > 0 && (
                                <div className="my-8">
                                    <ShopRelatedSection
                                        title={`Na loja: ${categoriaLoja.rotulo}`}
                                        products={categoriaLoja.produtos}
                                        href={`/loja?categoria=${categoriaLoja.categoriaLoja}`}
                                        verTudoLabel={`Ver todos de ${categoriaLoja.rotulo}`}
                                        contexto={`listagem:blog:${currentCategory}`}
                                        bloco="blog-vitrine-categoria"
                                    />
                                </div>
                            )}

                            {primaryPosts.length > vitrineDepois && (
                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {primaryPosts.slice(vitrineDepois).map(p => <BlogPostCard key={p.id} post={p} priority={false} categoryMap={categoryMap} locale={locale} compactoNoCelular />)}
                                </div>
                            )}

                            {posts.length > 0 && ADSENSE.slots.inline && (
                                <div className="mt-8">
                                    <AdSlotInline slot={ADSENSE.slots.inline} layout="feed" analyticsPlacement="blog_feed" />
                                </div>
                            )}

                            {compactPosts.length > 0 && (
                                <div className="mt-8">
                                    <div className="flex items-center gap-3 mb-4">
                                        <ArrowRight size={12} className="text-muted/50 shrink-0" />
                                        <p className="font-mono text-[10px] font-black uppercase tracking-[0.15em] text-foreground/50 shrink-0">{t('morePosts')}</p>
                                        <div className="flex-1 h-px bg-border" />
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        {compactPosts.map((p, i) => <BlogCompactCard key={p.id} post={p} rank={primaryPosts.length + i + 1} categoryMap={categoryMap} locale={locale} />)}
                                    </div>
                                </div>
                            )}

                            <Pagination currentPage={currentPage} totalPages={totalPages} buildHref={p => buildHref({ page: String(p) })} ariaLabel={t('paginationAria')}
                                resumo={t('summary', { total: formatNumber(total, undefined, locale), page: currentPage, pages: totalPages })} />
                        </div>

                        <aside aria-label={t('asideAria')} className="hidden lg:flex lg:flex-col lg:self-stretch">
                            {/* Só o anúncio acompanha a rolagem; o resto desce com a página e fica no fim da coluna. */}
                            {ADSENSE.slots.article_sidebar && (
                                <div className="hidden xl:block" style={{ position: 'sticky', top: 'calc(var(--site-sticky-top, 92px) + var(--section-bar-h, 44px) + 12px)' }}>
                                    <BlogListaSidebarAd slot={ADSENSE.slots.article_sidebar} />
                                </div>
                            )}
                            <div className="mt-8">
                                <BlogSidebar recentPosts={sidebarPosts} categories={categoriasForaDosChips} currentCategory={currentCategory} textos={{ continueArchive: t('continueArchive'), moreCategories: t('moreCategories') }} />
                            </div>
                        </aside>
                    </div>
                )}
            </div>
        </div>
    )
}
