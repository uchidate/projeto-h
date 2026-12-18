import { SITE_NAME } from '@/lib/constants/site'
import { comTituloNoIdioma } from '@/lib/i18n/titulo-no-idioma'
import { getTranslations } from 'next-intl/server'
import { DEFAULT_LOCALE, LOCALE_META, type Locale } from '@/lib/i18n/config'
import { buildAlternates } from '@/lib/i18n/alternates'
import { availableLocales, localizeEntity, semTraducao } from '@/lib/i18n/entity-translation'
import { href } from '@/lib/i18n/routes'
import { rotuloDaCategoriaEm } from '@/lib/i18n/rotulos-ficha'
import { AdSlotInline } from '@/components/ui/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { getFoodBySlug, getFoods, getRelatedFoods, FOOD_CATEGORY_EMOJI, KOREA_REGIONS } from '@/lib/wordpress/foods'
import { getProductionsByIds } from '@/lib/wordpress/productions'
import { SITE_URL } from '@/lib/constants/site'
import { stripHtml, getWPImage } from '@/lib/utils'
import { buildWordPressMetadata } from '@/lib/seo/wordpress'
import { buildBreadcrumbSchema, buildRecipeSchema } from '@/lib/seo/jsonld'
import { JsonLd } from '@/components/seo/JsonLd'
import { WpEditSetter } from '@/components/ui/WpEditContext'
import { metaDescriptionComida } from '@/lib/seo/metaDescription'
import { LojaEmLinha } from '@/components/ui/LojaEmLinha'
import { CitadoNoBlog } from '@/components/ui/CitadoNoBlog'
import { ProfileSection } from '@/components/profiles/ProfileSection'
import { getVitrineVinculada, buildVitrineMatcher } from '@/lib/wordpress/vitrine'
import { getPostsQueCitam } from '@/lib/wordpress/posts'
import { getReceita } from '@/lib/receitas'
import { dataComFuso } from '@/lib/blog/tempoRelativo'
import { temRecurso } from '@/lib/i18n/recursos'
import { ReceitaPreparo } from '@/components/food/ReceitaPreparo'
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

            {/* Hero */}
            <div className="border-b border-border/40">
                <div className="page-wrap py-6 sm:py-10">
                    <div className="flex flex-col sm:flex-row gap-6 sm:gap-10">
                        {/* Imagem */}
                        <div className="w-full sm:w-64 shrink-0">
                            <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-surface border border-border">
                                {img ? (
                                    <Image src={img.src} alt={name} fill className="object-cover" sizes="(max-width: 640px) 100vw, 256px" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <span className="text-[80px]">{catEmoji}</span>
                                    </div>
                                )}
                            </div>
                            {img && imageCredit && (
                                <p className="font-mono text-[10px] text-muted/60 mt-1.5 leading-snug">{imageCredit}</p>
                            )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            {catLabel && (
                                <p className="font-mono text-[11px] text-muted uppercase tracking-[0.06em] mb-2">
                                    {catEmoji} {catLabel}
                                </p>
                            )}
                            <h1 className="text-[32px] sm:text-[44px] font-black tracking-[-0.03em] leading-none">
                                {name}
                            </h1>
                            {acf.name_korean && (
                                <p className="text-[20px] text-muted mt-1">{acf.name_korean}</p>
                            )}
                            {acf.name_romanized && acf.name_romanized !== name && (
                                <p className="font-mono text-[13px] text-muted/70 mt-0.5 italic">{acf.name_romanized}</p>
                            )}

                            {food.excerpt?.rendered && (
                                <div className="text-[15px] leading-relaxed text-foreground/80 mt-4 max-w-xl"
                                    dangerouslySetInnerHTML={{ __html: food.excerpt.rendered }} />
                            )}

                            {/* Badges rápidos */}
                            <div className="flex flex-wrap gap-2 mt-5">
                                {spicy >= 0 && (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-surface font-mono text-[11px]">
                                        {spicy === 0 ? '✅' : '🌶️'.repeat(Math.min(spicy, 3))}
                                        <span className="text-muted">{ui(`spicy${Math.min(spicy, 5)}` as 'spicy2')}</span>
                                    </span>
                                )}
                                {acf.is_vegan && (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-green-600/40 bg-green-600/10 font-mono text-[11px] text-green-600">
                                        🌱 {ui('vegan')}
                                    </span>
                                )}
                                {!acf.is_vegan && acf.is_vegetarian && (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-green-600/40 bg-green-600/10 font-mono text-[11px] text-green-600">
                                        🥦 {ui('vegetarian')}
                                    </span>
                                )}
                                {acf.price_range && (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-surface font-mono text-[11px] text-muted">
                                        {acf.price_range}
                                    </span>
                                )}
                                {acf.region && (
                                    (KOREA_REGIONS as readonly string[]).includes(acf.region) ? (
                                        <Link
                                            href={`${href('foods', undefined, locale)}?region=${acf.region}`}
                                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-surface font-mono text-[11px] text-muted hover:text-foreground hover:border-border-strong transition-colors"
                                        >
                                            📍 {acf.region}
                                        </Link>
                                    ) : (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-surface font-mono text-[11px] text-muted">
                                            📍 {acf.region}
                                        </span>
                                    )
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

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
                    {dramasInFood.length > 0 && (
                        <section className="mt-10 pt-8 border-t border-border">
                            <h2 className="text-[18px] font-black tracking-tight mb-5">{ui('inDramas')}</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {dramasInFood.map(prod => {
                                    const title = stripHtml(prod.title.rendered)
                                    const prodImg = prod.featured_image_url
                                    return (
                                        <Link key={prod.id} href={href('production', { slug: prod.slug }, locale)}
                                            className="group flex items-center gap-3 p-3 rounded-xl border border-border hover:border-accent transition-colors bg-surface/40">
                                            {prodImg && (
                                                <div className="relative w-12 h-12 shrink-0 rounded-lg overflow-hidden bg-surface">
                                                    <Image src={prodImg} alt={title} fill className="object-cover" sizes="48px" />
                                                </div>
                                            )}
                                            <p className="text-[12px] font-semibold leading-tight group-hover:text-accent transition-colors line-clamp-2">
                                                {title}
                                            </p>
                                        </Link>
                                    )
                                })}
                            </div>
                        </section>
                    )}
                </div>

                {/* Sidebar */}
                <aside className="space-y-6">
                    {/* Ingredientes */}
                    {acf.main_ingredients && acf.main_ingredients.length > 0 && (
                        <div className="rounded-xl border border-border bg-surface/40 p-5">
                            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-3">{ui('ingredients')}</h3>
                            <ul className="space-y-1">
                                {acf.main_ingredients.map(ing => (
                                    <li key={ing} className="text-[13px] text-foreground/80">• {ing}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Onde comer */}
                    {acf.where_to_find && (
                        <div className="rounded-xl border border-border bg-surface/40 p-5">
                            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-3">{ui('whereToEat')}</h3>
                            <p className="text-[13px] text-foreground/80 leading-relaxed">{acf.where_to_find}</p>
                            <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${acf.region ?? ui('defaultPlace')}`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 mt-3 text-[12px] font-semibold text-accent hover:underline"
                            >
                                📍 {ui('viewOnMap')}
                            </a>
                        </div>
                    )}

                    {/* Ocasiões e estações */}
                    {!!(acf.occasion?.length || acf.season?.length) && (
                        <div className="rounded-xl border border-border bg-surface/40 p-5 space-y-4">
                            {acf.occasion && acf.occasion.length > 0 && (
                                <div>
                                    <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-2">{ui('occasion')}</h3>
                                    <div className="flex flex-wrap gap-1.5">
                                        {acf.occasion.map(occ => (
                                            <span key={occ} className="px-2 py-0.5 rounded-full border border-border font-mono text-[10px] text-muted">{occ}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {acf.season && acf.season.length > 0 && (
                                <div>
                                    <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-2">{ui('season')}</h3>
                                    <div className="flex flex-wrap gap-1.5">
                                        {acf.season.map(s => (
                                            <span key={s} className="px-2 py-0.5 rounded-full border border-border font-mono text-[10px] text-muted">{s}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Curiosidades */}
                    {acf.curiosidades && acf.curiosidades.length > 0 && (
                        <div className="rounded-xl border border-surface-editorial bg-surface-editorial/30 p-5">
                            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-accent mb-3">{ui('trivia')}</h3>
                            <ul className="space-y-2">
                                {acf.curiosidades.map((c, i) => (
                                    <li key={i} className="text-[13px] text-foreground/80 leading-relaxed">💡 {c}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Alérgenos */}
                    {acf.allergens && acf.allergens.length > 0 && (
                        <div className="rounded-xl border border-border bg-surface/40 p-5">
                            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-2">{ui('allergens')}</h3>
                            <div className="flex flex-wrap gap-1.5">
                                {acf.allergens.map(a => (
                                    <span key={a} className="px-2 py-0.5 rounded-full border border-border font-mono text-[10px] text-muted">⚠️ {a}</span>
                                ))}
                            </div>
                        </div>
                    )}
                </aside>
                </div>
            </ProfileSection>

            {/* Comidas relacionadas */}
            {relatedFoods.length > 0 && (
                <ProfileSection id="relacionadas" indented={false}>
                    <h2 className="text-[18px] font-black tracking-tight mb-5">{ui('related')}</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {relatedFoods.map(f => {
                            const fname = stripHtml(f.title.rendered)
                            const fImg = f.featured_image_url
                            const fCatEmoji = f.acf?.category ? FOOD_CATEGORY_EMOJI[f.acf.category] : '🍽️'
                            return (
                                <Link key={f.id} href={href('food', { slug: f.slug }, locale)}
                                    className="group flex flex-col rounded-xl border border-border hover:border-accent transition-colors overflow-hidden">
                                    <div className="relative aspect-square bg-surface overflow-hidden">
                                        {fImg ? (
                                            <Image src={fImg} alt={fname} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="(max-width: 640px) 50vw, 16vw" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <span className="text-[32px]">{fCatEmoji}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-2.5">
                                        <p className="text-[12px] font-bold leading-tight group-hover:text-accent transition-colors line-clamp-2">{fname}</p>
                                        {f.acf?.name_korean && (
                                            <p className="text-[10px] text-muted mt-0.5">{f.acf.name_korean}</p>
                                        )}
                                        {loja && naLojaMatcher([fname, ...(f.acf?.main_ingredients ?? [])]) && (
                                            <p className="font-mono text-[10px] font-semibold text-accent mt-0.5">🛍️ {ui('inStore')}</p>
                                        )}
                                    </div>
                                </Link>
                            )
                        })}
                    </div>
                    <div className="mt-6">
                        <Link href={href('foods', undefined, locale)} className="font-mono text-[12px] font-semibold text-muted hover:text-foreground transition-colors">
                            {ui('seeAll')}
                        </Link>
                    </div>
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
