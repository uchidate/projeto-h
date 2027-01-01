import { SITE_NAME } from '@/lib/constants/site'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'
import { loadMessages } from '@/lib/i18n/messages'
import { localizedFooterColumns, localizedNavigation } from '@/lib/i18n/navigation'
import { href } from '@/lib/i18n/routes'
import type { getMapaDeGuias } from '@/lib/guias/i18n'
import type { getSiteSettings } from '@/lib/wordpress/site-settings'

/** O rodapé traduzido listava todos os guias (100+ links, contra ~16 no português); fica só uma amostra e o resto está em Explorar > Guias. */
const GUIAS_NO_RODAPE = 6

interface Entrada {
    locale: Locale
    messages: Awaited<ReturnType<typeof loadMessages>>
    siteSettings: Awaited<ReturnType<typeof getSiteSettings>>
    guias: Awaited<ReturnType<typeof getMapaDeGuias>> | null
}

/** Menu, assinatura, subtítulos do logo e rodapé: do WordPress no português, das mensagens nos outros idiomas. */
export function montarNavegacao({ locale, messages, siteSettings, guias }: Entrada) {
    // O menu do WordPress é só português e aponta para rotas sem versão
    // traduzida. Fora do português, menu e rodapé listam apenas o que existe
    // no idioma — ver lib/i18n/navigation.ts.
    const navLabels = {
        home: messages.entity.breadcrumb.home,
        blog: messages.entity.breadcrumb.blog,
        productions: messages.entity.breadcrumb.productions,
        artists: messages.entity.breadcrumb.artists,
        groups: messages.entity.breadcrumb.groups,
        guides: messages.entity.breadcrumb.guides,
        foods: messages.entity.breadcrumb.foods,
        quiz: messages.entity.breadcrumb.quiz,
        calendar: messages.entity.breadcrumb.calendar,
        culture: messages.entity.breadcrumb.culture,
        fandoms: messages.entity.breadcrumb.fandoms,
    }
    const navigation = locale === DEFAULT_LOCALE ? siteSettings.navigation : localizedNavigation(locale, navLabels)
    // Assinatura, subtítulos do logo e rodapé legal vinham do WordPress, sempre
    // em português — apareciam inteiros nas páginas /en (visto em 2026-09-16).
    const layout = messages.entity.layout
    const isDefaultLocale = locale === DEFAULT_LOCALE
    const tagline = isDefaultLocale ? siteSettings.tagline : layout.tagline
    const logoSubtitles = isDefaultLocale ? siteSettings.logoSubtitles : layout.logoSubtitles
    const footerLabels = {
        rights: layout.rights,
        privacy: layout.privacy,
        terms: layout.terms,
        home: layout.home.replace('{site}', SITE_NAME),
        nav: layout.footerNav,
        // Só no português: a lista aponta para fichas em PT.
        mostSearched: isDefaultLocale ? 'Mais buscados' : undefined,
        homeHref: isDefaultLocale ? '/' : `/${locale}`,
        privacyHref: href('privacy', undefined, locale),
        termsHref: href('terms', undefined, locale),
    }
    // A loja só existe em português; entra no fim da primeira coluna (Catálogo) se o WordPress ainda não a listar.
    const comLoja = siteSettings.footerColumns.map((col, i) =>
        i === 0 && !col.links.some(link => link.href.startsWith('/loja'))
            ? { ...col, links: [...col.links, { label: 'Loja', href: '/loja' }] }
            : col)
    const footerColumns = locale === DEFAULT_LOCALE
        ? comLoja
        : localizedFooterColumns(locale, messages.entity.footer, navLabels,
            (guias?.traduzidos(locale) ?? []).slice(0, GUIAS_NO_RODAPE).flatMap(slugPt => {
                const hub = guias!.hubs.find(h => h.slug === slugPt)
                const g = hub && guias!.localizar(hub, locale)
                return g ? [{ label: g.shortTitle, href: href('guide', { slug: guias!.slugPublico(slugPt, locale)! }, locale) }] : []
            }))
    return { navigation, tagline, logoSubtitles, footerLabels, footerColumns, isDefaultLocale }
}
