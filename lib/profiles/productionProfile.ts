import type { WPProduction, WPTerm } from '@/lib/wordpress/types'
import { extractYoutubeId, formatDatePt, getWPTerms, stripHtml } from '@/lib/utils'
import { splitContentForAd } from '@/lib/utils/injectAd'
import { STATUS_LABELS } from '@/lib/productions/labels'
import { labelsFor } from '@/lib/i18n/labels'
import { intlLocale } from '@/lib/i18n/format'
import { papelNoIdioma } from '@/lib/productions/papelElenco'
import { SOURCE_LOCALE, type Locale } from '@/lib/i18n/config'
import { generosNoIdioma } from '@/lib/productions/generos'
import { metaDescription } from '@/lib/seo/metaDescription'

/**
 * Sinopse de verdade para o resumo da página, o FAQ e os dados estruturados.
 *
 * O `excerpt` das produções costuma ser uma frase padrão ("Conheça tudo sobre X.
 * Sinopse, elenco…") ou um texto cortado com reticências. A sinopse real está nos
 * primeiros parágrafos do conteúdo, depois de uma linha de ficha ("X (2020) é uma
 * série sul-coreana de 16 episódios…") e antes da lista de elenco. Pega o primeiro
 * parágrafo que não seja nenhum dos dois, cortado em fim de frase ou de palavra;
 * sem ele, devolve vazio, e o resumo omite o trecho em vez de mostrar texto genérico.
 */
export function sinopseResumo(contentHtml: string): string {
    const paragrafos = [...contentHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
        .map(m => stripHtml(m[1]).replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .slice(0, 4)
    const real = paragrafos.find(p =>
        p.length >= 80
        && !/^(no elenco|en el reparto|in the cast|elenco|reparto|cast|starring|com )/i.test(p)
        && !/^.{0,90}\(\d{4}\)\s+(é|is|es)\s+(uma?|una?|an?|o|el|la|the)\s/i.test(p))
    return real ? metaDescription(real, 420) : ''
}

export function buildProductionProfileModel(production: WPProduction, locale: Locale = SOURCE_LOCALE) {
    const labels = labelsFor(locale)
    const acf = production.acf ?? {}
    const title = stripHtml(production.title.rendered)
    const genres = generosNoIdioma(getWPTerms(production._embedded, 'production_genre') as WPTerm[], locale)
    const platforms = getWPTerms(production._embedded, 'production_platform') as WPTerm[]
    const [contentBefore, contentAfter] = splitContentForAd(production.content.rendered, 2)
    const galleryUrls = acf.gallery_urls ?? []
    const facts = acf.curiosidades ?? []
    const resumo = sinopseResumo(production.content.rendered)

    return {
        title,
        acf,
        genres,
        platforms,
        contentBefore,
        contentAfter,
        // FAQ e JSON-LD: a sinopse do conteúdo; o excerpt é só a reserva.
        synopsis: resumo || stripHtml(production.excerpt.rendered),
        sinopseResumo: resumo,
        displayType: acf.type === 'drama' ? labels.productionType('dramaDisplay') : acf.type ? labels.productionType(acf.type) : '',
        schemaType: acf.type === 'movie' ? 'Movie' as const : 'TVSeries' as const,
        galleryUrls,
        backdropUrl: acf.backdrop_url || galleryUrls[0],
        facts,
        castRoles: new Map((production.production_cast ?? []).map(item => [item.slug, papelNoIdioma(item.role, locale)])),
        statusInfo: acf.status_production && STATUS_LABELS[acf.status_production]
            ? { ...STATUS_LABELS[acf.status_production], label: labels.productionStatus(acf.status_production) ?? STATUS_LABELS[acf.status_production].label }
            : null,
        hasTrailer: !!(acf.trailer_url && extractYoutubeId(acf.trailer_url)),
        primaryPlatform: platforms[0]?.name,
        releaseLabel: acf.release_date ? formatDatePt(acf.release_date, intlLocale(locale)) : acf.year ? String(acf.year) : null,
    }
}

export type ProductionProfileModel = ReturnType<typeof buildProductionProfileModel>
