import { SITE_NAME } from '@/lib/constants/site'
import { comTituloNoIdioma } from '@/lib/i18n/titulo-no-idioma'
import { getTranslations } from 'next-intl/server'
import { DEFAULT_LOCALE, LOCALE_META, type Locale } from '@/lib/i18n/config'
import { buildAlternates } from '@/lib/i18n/alternates'
import { availableLocales, localizeEntity, semTraducao } from '@/lib/i18n/entity-translation'
import { href } from '@/lib/i18n/routes'
import { rotuloDaCategoriaEm } from '@/lib/i18n/rotulos-ficha'
import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getFoodBySlug, getFoods, getRelatedFoods, FOOD_CATEGORY_EMOJI } from '@/lib/wordpress/foods'
import { getProductionsByIds } from '@/lib/wordpress/productions'
import { SITE_URL } from '@/lib/constants/site'
import { stripHtml, getWPImage } from '@/lib/utils'
import { buildWordPressMetadata } from '@/lib/seo/wordpress'
import { buildBreadcrumbSchema, buildRecipeSchema } from '@/lib/seo/jsonld'
import { JsonLd } from '@/components/seo/JsonLd'
import { WpEditSetter } from '@/components/ui/WpEditContext'
import { metaDescriptionComida } from '@/lib/seo/metaDescription'
import { LojaEmLinha } from '@/components/loja/LojaEmLinha'
import { CitadoNoBlog } from '@/components/ui/CitadoNoBlog'
import { CabecalhoComida } from '@/components/comidas/ficha/CabecalhoComida'
import { DramasDaComida } from '@/components/comidas/ficha/DramasDaComida'
import { BarraLateralComida } from '@/components/comidas/ficha/BarraLateralComida'
import { ComidasRelacionadas } from '@/components/comidas/ficha/ComidasRelacionadas'
import { ProfileSection } from '@/components/profiles/ProfileSection'
import { getVitrineVinculada, buildVitrineMatcher } from '@/lib/wordpress/vitrine'
import { getPostsQueCitam } from '@/lib/wordpress/posts'
import { getReceita } from '@/lib/receitas'
import { dataComFuso } from '@/lib/blog/tempoRelativo'
import { temRecurso } from '@/lib/i18n/recursos'
import { ReceitaPreparo } from '@/components/comidas/ReceitaPreparo'
import { getMencoesNoAcervo } from '@/lib/wordpress/mentions'
import { MencionadoAcervo } from '@/components/companies/MencionadoAcervo'


type Params = Promise<{ slug: string; locale?: Locale }>

export async function slugsPreGerados() {
    try {
        const { items, totalPages } = await getFoods({ perPage: 100, orderby: 'date' })
        const slugs = items.map(f => ({ slug: f.slug }))
        if (totalPages > 1) {
            for (let p = 2; p <= totalPages; p++) {
                const { items: more } = await getFoods({ page: p, perPage: 100 })
                slugs.push(...more.map(f => ({ slug: f.slug })))
            }
        }
        return slugs
    } catch { return [] }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
    const { slug, locale = DEFAULT_LOCALE } = await params
    const found = await getFoodBySlug(slug)
    if (!found) return {}
    // Sem tradução publicada: a ficha em português, fora do índice e com canonical no original.
    if (semTraducao(found, locale)) {
        return { ...(await generateMetadata({ params: Promise.resolve({ slug }) })), robots: { index: false, follow: true } }
    }
    const food = localizeEntity(found, locale, 'food')
    const t = await getTranslations({ locale, namespace: 'entity.food' })

    const name = stripHtml(food.title.rendered)
    const korean = food.acf?.name_korean
    // Rank Math primeiro (como artista, grupo e produção); sem ele, o modelo e o excerpt.
    const title = food.meta?.rank_math_title?.trim()
        || (korean ? t('metaTitleKorean', { name, korean }) : t('metaTitle', { name }))
    const resumo = stripHtml(food.excerpt?.rendered || food.content?.rendered || '')
    const description = food.meta?.rank_math_description?.trim() || (resumo
        ? metaDescriptionComida(resumo, food.acf?.main_ingredients)
        : t('metaDescription', { name }))
    const image = getWPImage(food._embedded, food.featured_image_url)
    const url = `${SITE_URL}${href('food', { slug }, locale)}`

    return buildWordPressMetadata({
        title, description, url, image,
        languages: buildAlternates('food', { slug }, locale, availableLocales(found)).languages,
        ogLocale: LOCALE_META[locale].ogLocale,
    })
}

export default async function FoodPage({ params }: { params: Params }) {
    const { slug, locale = DEFAULT_LOCALE } = await params
    const sourceFood = await getFoodBySlug(slug)
    if (!sourceFood) notFound()
    const food = localizeEntity(sourceFood, locale, 'food')
    const ui = await getTranslations({ locale, namespace: 'entity.food.ui' })
    // Receita, matérias do blog e loja existem só em português: fora dele a ficha não os mostra.
    const loja = temRecurso('loja', locale)

    const acf = food.acf ?? {}
    const name = stripHtml(food.title.rendered)
    const img = getWPImage(food._embedded, food.featured_image_url)
    const imageCredit = stripHtml(food._embedded?.['wp:featuredmedia']?.[0]?.caption?.rendered ?? '')
    const catLabel = await rotuloDaCategoriaEm(acf.category, locale)
    const catEmoji = acf.category ? FOOD_CATEGORY_EMOJI[acf.category] : '🍽️'
    const spicy = acf.spicy_level ?? 0
    const foodUrl = `${SITE_URL}${href('food', { slug }, locale)}`

    // O índice de menções guarda o título em português: na ficha traduzida, `name` é o título traduzido e cairia na busca por texto (LIKE) a cada página.
    const nomeNoAcervo = stripHtml(sourceFood.title.rendered)
    const [vitrine, posts, mentions] = await Promise.all([
        getVitrineVinculada(acf.linked_products, [name, ...(acf.main_ingredients ?? [])], `comida:${slug}`, { temas: ['culinaria'] }),
        getPostsQueCitam(nomeNoAcervo),
        getMencoesNoAcervo(nomeNoAcervo, 3, { excluirCpt: 'food', excluirSlug: slug }),
    ])

    const [relatedFoods, dramasInFood, naLojaMatcher] = await Promise.all([
        getRelatedFoods(food.id, acf.category, 6).then(r => comTituloNoIdioma(r, 'food', locale)),
        acf.featured_in_dramas?.length
            ? getProductionsByIds(acf.featured_in_dramas).then(r => comTituloNoIdioma(r, 'production', locale))
            : Promise.resolve([]),
        buildVitrineMatcher(),
    ])

    const breadcrumbSchema = buildBreadcrumbSchema([
        { name: `${SITE_NAME}`, url: SITE_URL },
        { name: ui('breadcrumb'), url: `${SITE_URL}${href('foods', undefined, locale)}` },
        { name: name, url: foodUrl },
    ])

    const receita = await getReceita(slug, locale)

    const recipeSchema = buildRecipeSchema({
        name,
        nameKorean: acf.name_korean,
        description: stripHtml(food.excerpt?.rendered ?? ''),
        image: img?.src,
        url: foodUrl,
        category: catLabel,
        region: acf.region,
        ingredients: acf.main_ingredients,
        keywords: acf.curiosidades?.length ? [name] : undefined,
        isVegetarian: acf.is_vegetarian,
        isVegan: acf.is_vegan,
        datePublished: dataComFuso(food.date),
        dateModified: dataComFuso(food.modified),
        preparo: receita,
        locale,
    })

    return (
        <>
            <WpEditSetter postId={food.id} postType="food" />
            <JsonLd data={breadcrumbSchema} />
            {receita && <JsonLd data={recipeSchema} />}

            <CabecalhoComida name={name} img={img} imageCredit={imageCredit} catEmoji={catEmoji} catLabel={catLabel}
                spicy={spicy} acf={acf} excerpt={food.excerpt?.rendered} locale={locale} ui={ui} />

            <ProfileSection id="conteudo" indented={false}>
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10">
                {/* Conteúdo principal */}
                <div>
                    {food.content.rendered && (
                        <div
                            className="wp-article-content"
                            dangerouslySetInnerHTML={{ __html: food.content.rendered }}
                        />
                    )}

                    {receita && <ReceitaPreparo nome={name} receita={receita} locale={locale} />}

                    {/* Página sem anúncio nenhum até 2026-09-17 (inventário de todas as rotas no celular). */}
                    {ADSENSE.slots.inline && (
                        <div className="mt-10">
                            <AdSlotInline slot={ADSENSE.slots.inline} layout="content" analyticsPlacement="comida_ficha" />
                        </div>
                    )}

                    {/* Dramas que mencionam este prato */}
                    {/* Dramas que mencionam este prato */}
                    {dramasInFood.length > 0 && (
                        <DramasDaComida dramasInFood={dramasInFood} locale={locale} ui={ui} />
                    )}
                </div>

                {/* Sidebar */}
                <BarraLateralComida acf={acf} name={name} ui={ui} />
                </div>
            </ProfileSection>

            {/* Comidas relacionadas */}
            {relatedFoods.length > 0 && (
                <ProfileSection id="relacionadas" indented={false}>
                    <ComidasRelacionadas relatedFoods={relatedFoods} loja={loja} naLojaMatcher={naLojaMatcher} locale={locale} ui={ui} />
                </ProfileSection>
            )}

            {/* Loja e blog */}
            {loja && (vitrine.length > 0 || posts.length > 0 || mentions.length > 0) && (
                <ProfileSection id="loja-blog" indented={false}>
                    <div className="space-y-6">
                        <LojaEmLinha products={vitrine} bloco="comida-ficha" contexto={`comida:${slug}`} title={ui('shopTitle')}
                            href={`/loja/comida/${slug}`} verTudoLabel={ui('shopSeeAll')} />
                        <CitadoNoBlog posts={posts} />
                        <MencionadoAcervo mentions={mentions} />
                    </div>
                </ProfileSection>
            )}
        </>
    )
}
