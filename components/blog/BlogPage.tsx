import { AgendaSecao } from '@/components/agenda/AgendaSecao'
import Link from '@/components/i18n/LocalizedLink'
import { BuscaRecolhivel } from '@/components/ui/BuscaRecolhivel'
import { chipListagem } from '@/lib/ui/listagem'
import { ContinueDeOndeParou } from '@/components/artists/lista/ContinueDeOndeParou'
import { BookOpen, Sparkles, ArrowRight } from 'lucide-react'
import type { WPPost, WPTerm } from '@/lib/wordpress/types'
import type { ArchiveHub } from '@/lib/guias'
import { tituloDoBlog } from '@/lib/blog-titulo'
import { SearchInput } from '@/components/ui/SearchInput'
import { BlogPostCard } from '@/components/blog/BlogPostCard'
import { BlogCompactCard } from '@/components/blog/BlogCompactCard'
import { BlogSidebar } from '@/components/blog/BlogSidebar'
import { AdSlotInline } from '@/components/ui/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import { EmptyState } from '@/components/ui/EmptyState'
import { BlogDestaque } from '@/components/blog/BlogDestaque'
import { BlogHeroCompacto } from '@/components/blog/BlogHeroCompacto'
import { BlogEmAlta } from '@/components/blog/BlogEmAlta'
import { BlogGuiaCard } from '@/components/blog/BlogGuiaCard'
import { BlogListaSidebarAd } from '@/components/blog/BlogListaSidebarAd'
import { RastreioDeFiltros } from '@/components/analytics/RastreioDeFiltros'
import { ShopRelatedSection } from '@/components/ui/ShopRelatedSection'
import type { StoreProduct } from '@/lib/wordpress/store'
import { BlogMarcasFaixa } from '@/components/blog/BlogMarcasFaixa'
import type { MarcaDaCategoria } from '@/lib/blog/categoriaLoja'
import { formatNumber } from '@/lib/i18n/format'
import { getTranslations } from 'next-intl/server'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'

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

    // Paginação com números: janela de 5 páginas centrada na atual
    function pageNumbers(): (number | '…')[] {
        if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
        const pages: (number | '…')[] = [1]
        const start = Math.max(2, currentPage - 2)
        const end = Math.min(totalPages - 1, currentPage + 2)
        if (start > 2) pages.push('…')
        for (let i = start; i <= end; i++) pages.push(i)
        if (end < totalPages - 1) pages.push('…')
        pages.push(totalPages)
        return pages
    }

    /* Descoberta (guias que seguem lidos, guias por gênero, loja): entra depois do primeiro bloco de notícias.
       Antes vinha acima da lista e, no celular, a primeira notícia da grade só aparecia depois de umas quatro telas. */
    const descoberta = (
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
    const temDescoberta = showHero && (perenes.length >= 3 || guias.length > 0 || (emPt && shopProducts.length > 0))

    return (
        <div className="bg-background">
            {/* Chaves iguais ao SearchParams de `BlogPage`. */}
            <RastreioDeFiltros listagem="blog" filtros={['category', 'tag', 'page', 'search', 'order', 'tipo']} />
            {/* H1 só para leitor de tela e robô: o cabeçalho visual da página é o
                breadcrumb, e um título grande aqui mexeria no layout. */}
            <section className="page-wrap pb-2 pt-3 sm:pt-7" data-bloco="lista-topo">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:flex-nowrap lg:gap-7">
                    <h1 className="whitespace-nowrap max-sm:sr-only font-[family-name:var(--font-playfair)] text-[26px] font-bold leading-none sm:text-[44px]">
                        {currentCategoryLabel ?? t('articles')}
                        <span className="sr-only"> {tituloDoBlog({ categoria: currentCategoryLabel, tag: currentTag, busca: currentSearch }, t)}</span>
                        <span className="text-accent">.</span>
                        <span className="ml-3.5 font-sans text-[13px] font-semibold text-muted max-sm:hidden sm:text-[14px]">{formatNumber(total, undefined, locale)}</span>
                    </h1>
                    <BuscaRecolhivel rotulo={t('searchPlaceholder')} aberta={Boolean(currentSearch)} className="min-w-[150px] flex-1 lg:contents">
                        <SearchInput placeholder={t('searchPlaceholder')} param="search" current={currentSearch} className="!h-11 sm:!h-12 border-border-strong bg-surface lg:!w-full lg:max-w-[520px] lg:flex-1" />
                    </BuscaRecolhivel>
                    <div className="flex gap-2 overflow-x-auto max-sm:order-2 max-sm:-mr-4 max-sm:min-w-0 max-sm:flex-1 max-sm:pr-4 sm:max-lg:-mx-4 sm:max-lg:basis-[calc(100%+2rem)] sm:max-lg:px-4 max-sm:[&>*]:text-[13px] lg:ml-auto lg:overflow-visible" role="group" aria-label={t('categoriesAria')}>
                        <Link href={tipo === 'guias' ? '/blog?tipo=guias' : '/blog'} className={chipListagem(!currentCategory)}>{t('all')}</Link>
                        {categoriasChip.map(c => (
                            <Link key={c.id} href={`/blog?category=${c.slug}`} className={chipListagem(currentCategory === c.slug)}>{c.name}</Link>
                        ))}
                    </div>
                </div>
                {emPt && categoriaLoja && categoriaLoja.marcas.length >= 4 && (
                    <BlogMarcasFaixa marcas={categoriaLoja.marcas} rotulo={categoriaLoja.rotulo} todasHref={`/empresas?industry=${categoriaLoja.industria}`} />
                )}
            </section>

            <div className="page-wrap pt-3 pb-16 sm:pt-6">

                {showHero && (
                    <div className={`grid items-start gap-6 lg:gap-8 ${emAlta.length + ultimas.length > 0 ? 'md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]' : ''}`}>
                        {destaques.length > 1
                            ? <BlogDestaque candidatos={destaques.map((p, i) => ({
                                slug: p.slug,
                                categoria: categoryMap[p.categories?.[0]]?.slug ?? null,
                                node: <BlogHeroCompacto post={p} categoryMap={categoryMap} priority={i === 0} locale={locale} textos={{ cover: t('cover'), featured: t('featured') }} />,
                            }))} />
                            : <BlogHeroCompacto post={hero} categoryMap={categoryMap} priority locale={locale} textos={{ cover: t('cover'), featured: t('featured') }} />}
                        <BlogEmAlta posts={emAlta} ultimas={ultimas} locale={locale} textos={{ latest: t('latest'), trending: t('trending'), both: t('latestAndTrending'), tempo: { now: t('now'), minutesAgo: t('minutesAgo'), hoursAgo: t('hoursAgo'), yesterday: t('yesterday') } }} />
                    </div>
                )}
                {showHero && ADSENSE.slots.leaderboard && (
                    <div className="mt-6"><AdSlotInline slot={ADSENSE.slots.leaderboard} layout="topo" analyticsPlacement="blog_leaderboard" /></div>
                )}
                {/* Depois do anúncio, para não o empurrar; só aparece para quem já abriu alguma página. */}
                {showHero && <div className="mt-8 empty:hidden"><ContinueDeOndeParou preferido="artigo" semMargem /></div>}
                {/* Versão curta; a completa fica no calendário. Só em português: cidades e rótulos são em PT. */}
                {showHero && emPt && <div className="mt-8 empty:hidden"><AgendaSecao /></div>}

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
                                <div className="mb-4 flex gap-6 overflow-x-auto border-b border-border" role="group" aria-label={t('listTypeAria')}>
                                    {[
                                        { rotulo: t('tabNews'), href: '/blog', ativa: !order && !tipo },
                                        { rotulo: t('tabBuyingGuides'), href: '/blog?tipo=guias', ativa: tipo === 'guias' },
                                        // Ordem por leitura usa o campo `views`, que só o original em português acumula.
                                        ...(emPt ? [{ rotulo: t('tabMostRead'), href: '/blog?order=lidos', ativa: order === 'lidos' }] : []),
                                    ].map(a => (
                                        <Link key={a.href} href={a.href} aria-current={a.ativa ? 'page' : undefined} className={`flex h-11 shrink-0 items-center border-b-2 text-[14px] font-semibold transition-colors ${a.ativa ? 'border-accent text-accent' : 'border-transparent text-foreground-subtle hover:text-foreground'}`}>{a.rotulo}</Link>
                                    ))}
                                </div>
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

                            {temDescoberta && descoberta}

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

                            {totalPages > 1 && (
                                <nav className="mt-10 flex flex-wrap items-center justify-center gap-1.5" aria-label={t('paginationAria')}>
                                    {currentPage > 1 && (
                                        <Link href={buildHref({ page: String(currentPage - 1) })} scroll
                                            className="inline-flex min-h-11 min-w-11 items-center justify-center border border-border px-3 text-[12px] font-semibold text-muted transition-all hover:border-foreground hover:text-foreground sm:min-h-9 sm:min-w-9">
                                            ←
                                        </Link>
                                    )}
                                    {pageNumbers().map((p, i) =>
                                        p === '…'
                                            ? <span key={`ellipsis-${i}`} className="px-1 text-[12px] text-muted/40">…</span>
                                            : <Link key={p} href={buildHref({ page: String(p) })} scroll
                                                aria-current={p === currentPage ? 'page' : undefined} className={`inline-flex min-h-11 min-w-11 items-center justify-center px-3 text-center text-[12px] font-semibold transition-all sm:min-h-9 sm:min-w-9 ${p === currentPage ? 'bg-foreground text-background' : 'border border-border text-muted hover:border-foreground hover:text-foreground'}`}>
                                                {p}
                                            </Link>
                                    )}
                                    {currentPage < totalPages && (
                                        <Link href={buildHref({ page: String(currentPage + 1) })} scroll
                                            className="inline-flex min-h-11 min-w-11 items-center justify-center border border-border px-3 text-[12px] font-semibold text-muted transition-all hover:border-foreground hover:text-foreground sm:min-h-9 sm:min-w-9">
                                            →
                                        </Link>
                                    )}
                                    <span className="w-full text-center font-mono text-[10px] text-muted/50 mt-1">
                                        {t('summary', { total: formatNumber(total, undefined, locale), page: currentPage, pages: totalPages })}
                                    </span>
                                </nav>
                            )}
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
