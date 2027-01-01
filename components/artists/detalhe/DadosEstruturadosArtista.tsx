import type { Locale } from '@/lib/i18n/config'
import type { useTranslations } from 'next-intl'
import type { WPArtist, WPGroup } from '@/lib/wordpress/types'
import type { buildArtistProfileModel } from '@/lib/profiles/artistProfile'
import { JsonLd } from '@/components/seo/JsonLd'
import { ProfileProseStyles } from '@/components/profiles/ProfileProseStyles'
import { SITE_URL } from '@/lib/constants/site'
import { href } from '@/lib/i18n/routes'
import { alturaSchema, generoSchema, juntarSameAs, urlWikipedia } from '@/lib/seo/entidade'
import { alternateNames, performerIn } from '@/lib/seo/person'
import { stripHtml, toIsoDateString } from '@/lib/utils'
import type { WPProduction } from '@/lib/wordpress/types'

type Modelo = ReturnType<typeof buildArtistProfileModel>

interface Props {
    artist: WPArtist
    name: string
    acf: Modelo['acf']
    roleLabels: string[]
    socialEntries: Modelo['socialEntries']
    accent: Modelo['accent']
    image: { src: string } | null | undefined
    artistUrl: string
    groups: WPGroup[]
    productions: WPProduction[]
    agencyName: string | null
    locale: Locale
    tEntity: ReturnType<typeof useTranslations<'entity'>>
}

/** JSON-LD da pessoa e do breadcrumb, mais o estilo da bio (mantidos juntos na ordem original). */
export function DadosEstruturadosArtista({ artist, name, acf, roleLabels, socialEntries, accent, image, artistUrl, groups, productions, agencyName, locale, tEntity }: Props) {
    return (
        <>
            <JsonLd data={{
                '@context': 'https://schema.org', '@type': 'Person',
                name, alternateName: alternateNames(name, acf.name_hangul), url: artistUrl,
                image: image ? { '@type': 'ImageObject', url: image.src } : undefined,
                birthDate: toIsoDateString(acf.birth_date), deathDate: toIsoDateString(acf.death_date),
                // Sem `nationality`: era 'Korean' fixo para todos, inclusive
                // artistas filipinas, japonesas e tailandesas. Nenhum campo real o sustenta.
                birthPlace: acf.birth_place,
                jobTitle: roleLabels.join(', ') || undefined,
                memberOf: groups.length > 0
                    ? groups.map(g => ({ '@type': 'MusicGroup', name: stripHtml(g.title.rendered), url: `${SITE_URL}${href('group', { slug: g.slug }, locale)}` }))
                    : undefined,
                // Wikipedia primeiro: é a referência que o Google usa para
                // desambiguar a pessoa no Knowledge Graph (ver lib/seo/entidade.ts).
                sameAs: juntarSameAs([urlWikipedia(acf.wikipedia_title, artist.content.rendered)], socialEntries.map(s => s.url)),
                // Filmografia no schema: a busca dominante por artista é "<nome> filmes e programas de tv".
                performerIn: performerIn(productions, slug => `${SITE_URL}${href('production', { slug }, locale)}`),
                gender: generoSchema(acf.gender),
                height: alturaSchema(acf.height),
                affiliation: agencyName ? { '@type': 'Organization', name: agencyName } : undefined,
                description: stripHtml(artist.content.rendered).slice(0, 200) || undefined,
            }} />
            <ProfileProseStyles scope="artist-bio" accent={accent} />
            <JsonLd data={{
                '@context': 'https://schema.org', '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: tEntity('breadcrumb.artists'), item: `${SITE_URL}${href('artists', undefined, locale)}` },
                    { '@type': 'ListItem', position: 2, name, item: artistUrl },
                ],
            }} />
        </>
    )
}
