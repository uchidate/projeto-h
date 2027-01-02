import { getTranslations } from 'next-intl/server'
import { defaultCatalogLanguages } from '@/components/features/LocalizedCatalog'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'
import { hasLocale, localizeEntity } from '@/lib/i18n/entity-translation'
import { localizarCaminho } from '@/lib/i18n/localizar-caminho'
import { href } from '@/lib/i18n/routes'
import { temRecurso } from '@/lib/i18n/recursos'
import type { Metadata } from 'next'
import { metadataDeListagem } from '@/lib/listagem'
import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import { notFound } from 'next/navigation'
import Link from '@/components/i18n/LocalizedLink'
import { getFoods, KOREA_REGIONS } from '@/lib/wordpress/foods'
import type { FoodCategory } from '@/lib/wordpress/types'
import { SITE_URL } from '@/lib/constants/site'
import { stripHtml } from '@/lib/utils'
import { KoreaRegionMap } from '@/components/comidas/KoreaRegionMap'
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd'
import { buildVitrineMatcher } from '@/lib/wordpress/vitrine'
import { getPosts, getCategories } from '@/lib/wordpress/posts'
import { ShopRelatedSection } from '@/components/loja/ShopRelatedSection'
import { CATEGORIAS_COM_LOJA } from '@/lib/blog/categoriaLoja'
import { carregarLojaDoTema } from '@/lib/blog/lojaDoTema'
import { BlogMarcasFaixa } from '@/components/blog/BlogMarcasFaixa'
import { receitasEmDestaque } from '@/lib/comidas/receitasEmDestaque'
import { todasReceitas } from '@/lib/receitas'
import { produtosIcones } from '@/lib/comidas/iconesDaLoja'
import { ComidasDestaques } from '@/components/comidas/ComidasDestaques'
import { buildComidasPath, CURATED_COLLECTIONS, VALID_CATEGORIES, type ComidasParams } from '@/components/comidas/lista/comum'
import { FiltrosDeComida } from '@/components/comidas/lista/FiltrosDeComida'
import { CartaoDeComida } from '@/components/comidas/lista/CartaoDeComida'
import { Pagination } from '@/components/ui/Pagination'
import { ReceitasEmDestaque } from '@/components/comidas/lista/ReceitasEmDestaque'
import { ArtigosDoTema } from '@/components/comidas/lista/ArtigosDoTema'
export type SearchParams = Promise<{ search?: string; page?: string; category?: string; vegetarian?: string; occasion?: string; season?: string; maxSpicy?: string; region?: string }>


function buildComidasUrl(sp: ComidasParams, locale: Locale = DEFAULT_LOCALE) {
    return `${SITE_URL}${localizarCaminho(buildComidasPath(sp), locale)}`
}

export async function metadataComidas({ searchParams, locale = DEFAULT_LOCALE }: { searchParams: SearchParams; locale?: Locale }): Promise<Metadata> {
    const [sp, t] = await Promise.all([searchParams, getTranslations({ locale, namespace: 'entity.foodsList' })])
    const emPt = locale === DEFAULT_LOCALE
    const page = Math.max(1, parseInt(sp.page ?? '1', 10) || 1)
    const url = buildComidasUrl(sp, locale)
    const category = VALID_CATEGORIES.includes(sp.category as FoodCategory) ? (sp.category as FoodCategory) : undefined
    const vegetarian = sp.vegetarian === 'true' ? true : undefined
    const maxSpicy = sp.maxSpicy !== undefined ? parseInt(sp.maxSpicy, 10) : undefined
    const region = (KOREA_REGIONS as readonly string[]).includes(sp.region ?? '') ? sp.region : undefined
    const { totalPages } = await getFoods({ page, perPage: 48, search: sp.search, category, vegetarian, occasion: sp.occasion, season: sp.season, maxSpicy, region, orderby: 'date', order: 'desc', locale: emPt ? undefined : locale })
    const hasFacets = Boolean(sp.search || sp.category || sp.vegetarian || sp.occasion || sp.season || sp.maxSpicy || sp.region)

    return metadataDeListagem({
        titulo: t('metaTitle'),
        descricao: t('metaDescription'),
        url, page, totalPages, temFiltro: hasFacets,
        urlDaPagina: (p) => buildComidasUrl({ ...sp, page: String(p) }, locale),
        idiomas: () => defaultCatalogLanguages('foods', locale),
    })
}

export async function ComidasListagem({ searchParams, locale = DEFAULT_LOCALE }: { searchParams: SearchParams; locale?: Locale }) {
    const [sp, t, tCat] = await Promise.all([
        searchParams,
        getTranslations({ locale, namespace: 'entity.foodsList' }),
        getTranslations({ locale, namespace: 'entity.food.categories' }),
    ])
    const emPt = locale === DEFAULT_LOCALE
    const rotuloCategoria = (c: string) => tCat(c as 'rice')
    const page = Math.max(1, parseInt(sp.page ?? '1', 10) || 1)
    const category = VALID_CATEGORIES.includes(sp.category as FoodCategory) ? (sp.category as FoodCategory) : undefined
    const vegetarian = sp.vegetarian === 'true' ? true : undefined
    const maxSpicy = sp.maxSpicy !== undefined ? parseInt(sp.maxSpicy, 10) : undefined
    const region = (KOREA_REGIONS as readonly string[]).includes(sp.region ?? '') ? sp.region : undefined
    const activeCollection = CURATED_COLLECTIONS.find(c =>
        (c.params.occasion ?? undefined) === sp.occasion &&
        (c.params.season ?? undefined) === sp.season &&
        (c.params.vegetarian ?? undefined) === sp.vegetarian &&
        (c.params.maxSpicy ?? undefined) === sp.maxSpicy,
    )

    // Guias e vitrine do tema só na primeira página sem filtro: com filtro ou busca, a lista de pratos é o assunto.
    const semFiltro = page === 1 && !(sp.search || sp.category || sp.vegetarian || sp.occasion || sp.season || sp.maxSpicy || sp.region)
    const cfgLoja = CATEGORIAS_COM_LOJA['comida']
    const [{ items: foodsBrutos, total, totalPages }, temVitrine, artigos, lojaDoTema, todosPratos, mapaReceitas] = await Promise.all([
        getFoods({
            page,
            perPage: 48,
            search: sp.search,
            category,
            vegetarian,
            occasion: sp.occasion,
            season: sp.season,
            maxSpicy,
            region,
            orderby: 'date',
            order: 'desc',
            locale: emPt ? undefined : locale,
        }),
        // Loja, marcas e receitas com preço em reais e link de afiliado são só em português (manifesto de rotas).
        buildVitrineMatcher(),
        semFiltro ? artigosDoTema('comida', locale) : Promise.resolve(null),
        temRecurso('loja', locale) && semFiltro && cfgLoja ? carregarLojaDoTema(cfgLoja, 'comidas:lista') : Promise.resolve(undefined),
        // As receitas saem do acervo todo: as 48 mais novas da página podem não incluir nenhuma com modo de preparo.
        semFiltro ? getFoods({ perPage: 100, locale: emPt ? undefined : locale }).catch(() => null) : Promise.resolve(null),
        semFiltro ? todasReceitas(locale) : Promise.resolve({}),
    ])
    // Outro idioma: só prato com ficha traduzida, já com o texto do idioma.
    const foods = emPt ? foodsBrutos : foodsBrutos.filter(f => hasLocale(f, locale)).map(f => localizeEntity(f, locale, 'food'))
    const pratosDasReceitas = todosPratos
        ? (emPt ? todosPratos.items : todosPratos.items.filter(f => hasLocale(f, locale)).map(f => localizeEntity(f, locale, 'food')))
        : []
    const receitas = receitasEmDestaque(pratosDasReceitas, mapaReceitas, 4)
    const iconesDaLoja = semFiltro && lojaDoTema ? produtosIcones(lojaDoTema.todos, 8, 'comidas:destaques') : []
    if (page > Math.max(1, totalPages)) notFound()

    return (
        <>
            <BreadcrumbJsonLd items={[{ name: t('breadcrumb'), path: href('foods', undefined, locale) }]} />
        <div>
            {/* Header */}
            <div className="border-b border-border/40">
                <div className="page-wrap py-6 sm:py-10">
                    <p className="font-mono text-[11px] text-muted uppercase tracking-[0.06em] mb-1">{t('kicker')}</p>
                    <h1 className="text-[28px] sm:text-[40px] font-black tracking-[-0.03em] leading-tight">
                        {t('h1')}
                    </h1>
                    <p className="text-[14px] leading-relaxed text-foreground/70 mt-3 max-w-2xl">
                        {t('intro')}
                    </p>
                </div>
            </div>

            <FiltrosDeComida sp={sp} category={category} activeCollection={activeCollection} rotuloCategoria={rotuloCategoria} t={t} />


            {/* Pratos mais famosos: gancho de curiosidade logo no topo, só na primeira página sem filtro. */}
            {semFiltro && (
                <ComidasDestaques
                    pratos={pratosDasReceitas}
                    rotulos={{ kicker: t('featuredKicker'), titulo: t('featuredTitle'), didYouKnow: t('featuredDidYouKnow'), seeDish: t('featuredSee') }}
                    rotuloCategoria={rotuloCategoria}
                />
            )}

            {semFiltro && iconesDaLoja.length >= 3 && (
                <ShopRelatedSection
                    title="Ícones da prateleira coreana"
                    products={iconesDaLoja}
                    href={`/loja?categoria=${lojaDoTema?.categoriaLoja}`}
                    verTudoLabel="Ver todos de Comida"
                    contexto="comidas:destaques"
                    bloco="comidas-destaques-produtos"
                />
            )}

            {/* Guias e artigos do tema: quem chega pelo catálogo encontra também a leitura e a loja. */}
            {artigos && artigos.posts.length >= 3 && (
                <ArtigosDoTema artigos={artigos} locale={locale} t={t} />
            )}


            {lojaDoTema && lojaDoTema.marcas.length >= 4 && (
                <div className="page-wrap border-b border-border/40 pb-6">
                    <BlogMarcasFaixa marcas={lojaDoTema.marcas} rotulo={lojaDoTema.rotulo} todasHref={`/empresas?industry=${lojaDoTema.industria}`} />
                </div>
            )}

            {/* Mapa por região */}
            {page === 1 && (
                <div className="page-wrap py-8">
                    <KoreaRegionMap activeRegion={region} locale={locale} />
                </div>
            )}

            {/* Grid */}
            <div className="page-wrap py-8">
                {foods.length === 0 ? (
                    <div className="flex flex-col items-center py-20 text-center">
                        <p className="text-[48px] mb-4">🍜</p>
                        <p className="text-[16px] font-bold mb-1">{t('emptyTitle')}</p>
                        <p className="text-[13px] text-muted mb-4">{t('emptyText')}</p>
                        <Link href="/comidas" className="text-[13px] font-semibold text-accent hover:underline">
                            {t('emptyBack')}
                        </Link>
                    </div>
                ) : (
                    <>
                        <p className="font-mono text-[11px] text-muted mb-6">
                            {t('count', { count: total })}
                            {category ? t('countIn', { category: rotuloCategoria(category) }) : ''}
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                            {foods.map(food => (
                                <CartaoDeComida key={food.id} food={food} rotuloCategoria={rotuloCategoria}
                                    naLoja={temRecurso('loja', locale) && temVitrine([stripHtml(food.title.rendered), ...(food.acf?.main_ingredients ?? [])])} t={t} />
                            ))}
                        </div>

                        {/* Página sem anúncio nenhum até 2026-09-17 (inventário de todas as rotas no celular). */}
                        {foods.length > 0 && ADSENSE.slots.inline && (
                            <div className="mt-10">
                                <AdSlotInline slot={ADSENSE.slots.inline} layout="feed" analyticsPlacement="comidas_lista" />
                            </div>
                        )}

                        {/* Paginação */}
                        {totalPages > 1 && (
                            <Pagination currentPage={page} totalPages={totalPages} buildHref={p => buildComidasPath({ ...sp, page: String(p) })} labels={{ prev: t('prev'), next: t('next') }} resumo={t('pageOf', { page, total: totalPages })} />
                        )}
                    </>
                )}
            </div>

            {receitas.length > 0 && (
                <ReceitasEmDestaque receitas={receitas} t={t} />
            )}

            {lojaDoTema && lojaDoTema.produtos.length >= 4 && (
                <ShopRelatedSection
                    title="Na loja: Comida"
                    products={lojaDoTema.produtos}
                    href={`/loja?categoria=${lojaDoTema.categoriaLoja}`}
                    verTudoLabel="Ver todos de Comida"
                    contexto="comidas:lista"
                    bloco="comidas-vitrine"
                />
            )}
        </div>
        </>
    )
}

/** Artigos mais recentes da categoria do blog; falha do WordPress não derruba o catálogo. */
async function artigosDoTema(categoria: string, locale: Locale) {
    try {
        const emPt = locale === DEFAULT_LOCALE
        const [{ items }, categorias, rotulos] = await Promise.all([
            getPosts({ category: categoria, perPage: 4, includeContent: false, lang: emPt ? undefined : locale }),
            getCategories(),
            getTranslations({ locale, namespace: 'home.categorias' }) as unknown as Promise<{ (chave: string): string; has(chave: string): boolean }>,
        ])
        // Categorias vêm do WordPress em português; fora dele o rótulo traduzido, quando existe.
        const nome = (c: { name: string; slug: string }) => (!emPt && rotulos.has(c.slug) ? rotulos(c.slug) : c.name)
        return { posts: items, categoryMap: Object.fromEntries(categorias.map(c => [c.id, { name: nome(c), slug: c.slug }])) }
    } catch {
        return null
    }
}