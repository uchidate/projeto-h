import { hasLocale, localizeEntity } from '@/lib/i18n/entity-translation'
import type { Locale } from '@/lib/i18n/config'
import type { WPArtist, WPGroup, WPProduction } from '@/lib/wordpress/types'
import { getHubItems } from '@/lib/guias/hub-items'
import type { ArchiveHub } from '@/lib/guias/types'

/** Quantas fichas o guia traduzido mostra (a mesma conta da página, para o índice e o sitemap concordarem com ela). */
export const POR_GUIA = 48

const TIPO_DA_FICHA = { productions: 'production', artists: 'artist', groups: 'group' } as const

/** As fichas do guia que têm página no idioma, já localizadas. Guia sem nenhuma fica fora do índice (noindex). */
export async function fichasDoGuia(hub: ArchiveHub, locale: Locale) {
    const r = await getHubItems(hub, { locale, perPage: POR_GUIA })
    const tipo = TIPO_DA_FICHA[r.kind]
    const produtos = (r.items as Array<WPArtist | WPGroup | WPProduction>).filter((p) => hasLocale(p, locale)).map((p) => localizeEntity(p, locale, tipo))
    return { produtos, total: r.total, kind: r.kind }
}
