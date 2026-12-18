import { ChamadasDeEspecial } from '@/components/movimento/ChamadasDeEspecial'
import { especiaisCom } from '@/lib/movimento/receitas'
import { SITE_NAME } from '@/lib/constants/site'
import { comTituloNoIdioma } from '@/lib/i18n/titulo-no-idioma'
import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProductionBySlug, getSmartRelatedProductions, getProductionGenres } from '@/lib/wordpress/productions'
import { getFoodsFeaturedInProduction } from '@/lib/wordpress/foods'
import { getArtists } from '@/lib/wordpress/artists'
import { getPrateleiraDaObra } from '@/lib/wordpress/vitrine'
import { getPostsCitando, getCategories } from '@/lib/wordpress/posts'
import { SITE_URL, buildOgImageUrl } from '@/lib/constants/site'
import { stripHtml, getWPImage } from '@/lib/utils'
import { buildWordPressMetadata } from '@/lib/seo/wordpress'
import { buildBreadcrumbSchema } from '@/lib/seo/jsonld'
import { JsonLd } from '@/components/seo/JsonLd'
import { WpEditSetter } from '@/components/ui/WpEditContext'
import { ProductionDetailPage } from '@/components/productions/ProductionDetailPage'
import { getHubsForProduction } from '@/lib/guias/hub-lookup'
import { getCenas } from '@/lib/tmdb/imagens'
import { getEpisodios } from '@/lib/tmdb/episodios'
import { getAvaliacao } from '@/lib/tmdb/avaliacao'
import { getDisponibilidade } from '@/lib/tmdb/watchProviders'
import { descricaoOndeAssistir, tituloOndeAssistir, usaPadraoOndeAssistir, type Fmt } from '@/lib/seo/productionOndeAssistir'
import { RastreioDeRolagem } from '@/components/analytics/RastreioDeRolagem'

import { href } from '@/lib/i18n/routes'
import type { Locale } from '@/lib/i18n/config'
import { nomeDoGenero } from '@/lib/productions/generos'
import { fichaFina } from '@/lib/i18n/ficha-fina'
import { availableLocales, indexableLocales, localizeEntity, semTraducao } from '@/lib/i18n/entity-translation'
import { buildAlternates } from '@/lib/i18n/alternates'
import { buildLanguageLinks } from '@/lib/i18n/language-links'
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher'
import { AvisoSemTraducao } from '@/components/i18n/AvisoSemTraducao'
import { DEFAULT_LOCALE, LOCALE_META } from '@/lib/i18n/config'
import { temRecurso } from '@/lib/i18n/recursos'
import { emAltaPara, getStreamingTopShows, type ShowsByPlatform } from '@/lib/tmdb/streaming'
import { metaDescription } from '@/lib/seo/metaDescription'

/**
 * Ficha de produção, compartilhada entre idiomas — mesmo padrão de ArtistRoute.
 */
export async function buildProductionMetadata(slug: string, locale: Locale): Promise<Metadata> {
    const found = await getProductionBySlug(slug)
    if (!found) return {}
    // Sem tradução publicada: mesma ficha em português como conteúdo, fora do índice
    // e com canonical na versão original (D10 em docs/I18N-V2.md).
    if (semTraducao(found, locale)) {
        return { ...(await buildProductionMetadata(slug, DEFAULT_LOCALE)), robots: { index: false, follow: true } }
    }
    const production = localizeEntity(found, locale, 'production')

    const productionTitle = stripHtml(production.title.rendered)
    const t = await getTranslations({ locale, namespace: 'entity' })
    const productionType = t(
        production.acf?.type === 'movie' ? 'production.type.movie'
            : production.acf?.type === 'variety' ? 'production.type.variety'
            : 'production.type.drama',
    )
    // Título manual do Rank Math tem prioridade; fallback mantém nome + intenção de busca.
    // Título manual do Rank Math tem prioridade; fallback mantém nome + intenção de busca.
    let title = (production.meta?.rank_math_title as string | undefined) || t('production.metaTitle', { title: productionTitle, type: productionType })
    let description = (production.meta?.rank_math_description as string | undefined)
        || metaDescription(stripHtml(production.excerpt.rendered))
    // Título e descrição "onde assistir" (lib/seo/productionOndeAssistir.ts), a partir de campos estruturados.
    // Ficha sem disponibilidade no Brasil nem plataforma no catálogo fica com o título comum: não promete o que não responde.
    const disponibilidade = usaPadraoOndeAssistir(slug) ? await getDisponibilidade(found.acf?.tmdb_id, found.acf?.type) : null
    const experimento = usaPadraoOndeAssistir(slug)
        && (disponibilidade?.brasil !== undefined || (found.acf?.platforms?.length ?? 0) > 0)
    if (experimento) {
        const fmt: Fmt = (key, vars) => t(`production.seo.${key}` as Parameters<typeof t>[0], vars)
        const castSlugs = (found.production_cast ?? []).map(c => c.slug).slice(0, 3)
        const elenco = castSlugs.length > 0
            ? (await getArtists({ slug: castSlugs.join(','), perPage: castSlugs.length })).items.map(a => stripHtml(a.title.rendered))
            : []
        const ano = production.acf?.year
        title = tituloOndeAssistir(productionTitle, ano, fmt)
        description = descricaoOndeAssistir({
            titulo: productionTitle, ano, tipo: productionType,
            episodios: Number(production.acf?.episodes) || undefined,
            brasil: disponibilidade?.brasil, elenco,
        }, fmt)
    }
    const image = getWPImage(undefined, production.featured_image_url, title)
    const url = `${SITE_URL}${href('production', { slug }, locale)}`

    const ogImage = buildOgImageUrl({
        title,
        subtitle: description,
        image: image?.src,
        type: 'production',
    })

    const metadata = buildWordPressMetadata({
        title,
        description,
        url,
        image,
        ogImageOverride: ogImage,
        languages: buildAlternates('production', { slug }, locale, indexableLocales(found, 'production')).languages,
        ogLocale: LOCALE_META[locale].ogLocale,
        semMarca: experimento,
    })
    // Tradução de uma frase só é conteúdo raso: acessível, mas fora do índice (mesma regra da ficha de artista).
    return locale !== DEFAULT_LOCALE && fichaFina(production.content.rendered)
        ? { ...metadata, robots: { index: false, follow: true } }
        : metadata
}

export async function ProductionRoute({ slug, locale }: { slug: string; locale: Locale }) {
    const sourceProduction = await getProductionBySlug(slug)
    if (!sourceProduction) notFound()
    const emFallback = semTraducao(sourceProduction, locale)
    // Só consulta quando o catálogo não tem plataforma: com dado nosso, o cartão normal já responde.
    const semPlataforma = !(sourceProduction.acf?.platforms?.length) || usaPadraoOndeAssistir(slug)
    const disponibilidadePromise = semPlataforma
        ? getDisponibilidade(sourceProduction.acf?.tmdb_id, sourceProduction.acf?.type)
        : Promise.resolve(null)
    const [languageLinks, tSwitcher] = await Promise.all([
        buildLanguageLinks('production', { slug }, locale, availableLocales(sourceProduction)),
        getTranslations({ locale, namespace: 'entity.switcher' }),
    ])
    const production = localizeEntity(sourceProduction, locale, 'production')
    // Catálogo sem fotos: usa cenas do TMDB para a galeria (ambas as estruturas leem gallery_urls).
    if (!(production.acf?.gallery_urls?.length)) {
        const cenas = await getCenas(production.acf?.tmdb_id, production.acf?.type)
        if (cenas.length > 0) production.acf = { ...production.acf, gallery_urls: cenas }
    }
    if (production.acf?.adult_content) notFound()

    const castDetails = production.production_cast?.length
        ? production.production_cast
        : (production.artist_slugs ?? []).map(castSlug => ({ slug: castSlug, role: '' }))
    const castSlugs = castDetails.map(item => item.slug)
    const productionTitle = stripHtml(production.title.rendered)

    const [disponibilidade, episodios, avaliacao] = await Promise.all([
        disponibilidadePromise,
        getEpisodios(production.acf?.tmdb_id, production.acf?.type, locale),
        getAvaliacao(production.acf?.tmdb_id, production.acf?.type),
    ])
    const [castItems, related, { items: relatedPosts }, categories, allGenreTerms, foodsInProduction, streaming] = await Promise.all([
        // O WordPress recusa per_page acima de 100: elenco grande vai em lotes.
        Promise.all(Array.from({ length: Math.ceil(castSlugs.length / 100) }, (_, i) => castSlugs.slice(i * 100, (i + 1) * 100))
            .map(lote => getArtists({ slug: lote.join(','), perPage: lote.length }).then(r => r.items)))
            .then(lotes => lotes.flat()),
        getSmartRelatedProductions({
            excludeId: production.id,
            genreId: (production.production_genre ?? [])[0],
            type: production.acf?.type,
            castSlugs,
            genres: [],
        }),
        // Título em português: é o que o índice de menções guarda (na ficha traduzida `productionTitle` cairia na busca por texto).
        getPostsCitando(stripHtml(sourceProduction.title.rendered), { perPage: 4, orderby: 'date', includeContent: false, revalidate: 21600 }),
        getCategories(),
        getProductionGenres(),
        getFoodsFeaturedInProduction(production.id),
        // Catálogo do Brasil; se a consulta falhar, a ficha sai sem o bloco.
        temRecurso('streamingBrasil', locale)
            ? getStreamingTopShows().catch((): ShowsByPlatform => ({}))
            : Promise.resolve<ShowsByPlatform>({}),
    ])
    // Maior tráfego do site e sem loja até aqui. A loja só existe em português.
    const prateleira = locale === DEFAULT_LOCALE
        ? await getPrateleiraDaObra({ tituloObra: productionTitle, artistIds: castItems.map(a => a.id), comidas: foodsInProduction.map(f => stripHtml(f.title.rendered)), contexto: `producao:${slug}` })
        : { produtos: [], motivos: {} }
    const shopProducts = prateleira.produtos

    const genreTermMap = Object.fromEntries(allGenreTerms.map(t => [t.id, { name: nomeDoGenero(t.slug, t.name, locale), slug: t.slug }]))
    const genres = (production.production_genre ?? [])
        .map(id => genreTermMap[id])
        .filter((t): t is { name: string; slug: string } => !!t)
        .map((t, i) => ({ id: (production.production_genre ?? [])[i], ...t }))
    const categoryMap = Object.fromEntries(categories.map(c => [c.id, { name: c.name, slug: c.slug }]))
    const castBySlug = new Map(castItems.map(artist => [artist.slug, artist]))
    const cast = castDetails
        .map(item => castBySlug.get(item.slug))
        .filter((artist): artist is NonNullable<typeof artist> => artist !== undefined)

    const relatedHubs = getHubsForProduction(production)
    const emAlta = emAltaPara(streaming, [production.slug, ...related.map(r => r.slug)])

    const title = stripHtml(production.title.rendered)
    const url = `${SITE_URL}${href('production', { slug }, locale)}`

    const t = await getTranslations({ locale, namespace: 'entity' })
    const breadcrumbSchema = buildBreadcrumbSchema([
        { name: `${SITE_NAME}`, url: SITE_URL },
        { name: t('breadcrumb.productions'), url: `${SITE_URL}${href('productions', undefined, locale)}` },
        ...(genres[0] ? [{ name: genres[0].name, url: `${SITE_URL}${href('productions', undefined, locale)}?genero=${genres[0].slug}` }] : []),
        { name: title, url },
    ])

    const temas = locale === DEFAULT_LOCALE ? await especiaisCom('doramas', slug) : []

    return (
        <>
            <WpEditSetter postId={production.id} postType="production" />
            {emFallback && <AvisoSemTraducao locale={locale} hrefOriginal={href('production', { slug }, DEFAULT_LOCALE)} />}
            <RastreioDeRolagem caminho={href('production', { slug }, locale)} />
            <JsonLd data={breadcrumbSchema} />
            <ProductionDetailPage especiais={<ChamadasDeEspecial itens={temas} quem={title} />} production={production} disponibilidade={disponibilidade} avaliacao={avaliacao} episodios={episodios} cast={cast} related={comTituloNoIdioma(related, 'production', locale)} relatedPosts={locale === DEFAULT_LOCALE ? relatedPosts : []} relatedHubs={relatedHubs} categoryMap={categoryMap} shopProducts={shopProducts} shopMotivos={prateleira.motivos} foodsInProduction={foodsInProduction} emAlta={emAlta} />
            {languageLinks.length > 0 && <LanguageSwitcher availableIn={tSwitcher('availableIn')} dismissLabel={tSwitcher('dismiss')} links={languageLinks} />}
        </>
    )
}
