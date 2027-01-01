import type { useTranslations } from 'next-intl'
import type { WPArtist, WPGroup } from '@/lib/wordpress/types'
import type { EntityFAQItem } from '@/components/seo/EntityFAQ'
import { juntarSameAs, urlWikipedia } from '@/lib/seo/entidade'
import { firstSentence } from '@/lib/seo/firstSentence'
import { formatDate } from '@/lib/i18n/format'
import { href } from '@/lib/i18n/routes'
import type { Locale } from '@/lib/i18n/config'
import { SITE_URL } from '@/lib/constants/site'
import { parseAcfDate, stripHtml } from '@/lib/utils'

/** Respostas diretas às buscas reais do GSC ("em que ano o grupo debutou", "empresa do grupo", "quantos integrantes"). */
export function montarFaqDoGrupo({ t, locale, group, acf, name, year, hasBio, agencyName, activeCount, activeMembers, formerCount }: {
    t: ReturnType<typeof useTranslations<'profile'>>
    locale: Locale
    group: WPGroup
    acf: NonNullable<WPGroup['acf']>
    name: string
    year: number | string | null | undefined
    hasBio: boolean
    agencyName: string | null
    activeCount: number
    activeMembers: WPArtist[]
    formerCount: number
}): EntityFAQItem[] {
    const bioLead = firstSentence(stripHtml(group.content.rendered))
    const debutDate = acf.debut_date && /^\d{8}$|^\d{4}-\d{2}-\d{2}$/.test(acf.debut_date)
        ? formatDate(parseAcfDate(acf.debut_date), undefined, locale)
        : null
    const activeNames = activeMembers.map(member => stripHtml(member.title.rendered))
    return [
        {
            question: t('group.faq.whoQ', { name }),
            answer: bioLead || (hasBio ? t('group.faq.whoABio', { name }) : t('group.faq.whoANoBio', { name })),
        },
        year
            ? {
                question: t('group.faq.debutQ', { name }),
                answer: t('group.faq.debutA', { name, year: debutDate ?? String(year), agency: agencyName ? t('group.faq.debutAgency', { agency: agencyName }) : '' }),
            }
            : null,
        activeCount > 0
            ? {
                question: t('group.faq.membersQ', { name }),
                // Nomes só quando todas as integrantes ativas têm ficha: lista
                // parcial numa resposta de "quantos" induziria ao erro.
                answer: activeNames.length === activeCount
                    ? t('group.faq.membersANames', { name, count: activeCount, names: activeNames.join(', ') })
                    : t('group.faq.membersA', {
                        name,
                        count: activeCount,
                        former: formerCount > 0 ? t('group.faq.membersFormer', { count: formerCount }) : '',
                    }),
            }
            : null,
        agencyName
            ? {
                question: t('group.faq.agencyQ', { name }),
                answer: t('group.faq.agencyA', { name, agency: agencyName }),
            }
            : null,
        acf.fandom_name
            ? {
                question: t('group.faq.fandomQ', { name }),
                answer: t('group.faq.fandomA', { name, fandom: acf.fandom_name }),
            }
            : null,
    ].filter(Boolean).slice(0, 5) as EntityFAQItem[]
}

/** Dados estruturados (schema.org MusicGroup) da ficha do grupo. */
export function montarJsonLdDoGrupo({ group, acf, name, year, image, groupUrl, socialEntries, activeMembers, memberPositions, locale, rotuloPosicao }: {
    group: WPGroup
    acf: NonNullable<WPGroup['acf']>
    name: string
    year: number | string | null | undefined
    image?: string
    groupUrl: string
    socialEntries: { href: string }[]
    activeMembers: WPArtist[]
    memberPositions: Record<string, string[]>
    locale: Locale
    rotuloPosicao: (p: string) => string
}) {
    return {
        '@context': 'https://schema.org',
        '@type': 'MusicGroup',
        name,
        alternateName: acf.name_hangul,
        url: groupUrl,
        image,
        foundingDate: year ? `${year}` : undefined,
        genre: 'K-Pop',
        sameAs: juntarSameAs(
            [urlWikipedia((acf as { wikipedia_title?: string }).wikipedia_title, group.content?.rendered)],
            socialEntries.map(s => s.href),
            acf.website ? [acf.website] : [],
        ),
        member: activeMembers.length > 0 ? activeMembers.map(member => {
            const positions = memberPositions[member.slug] ?? []
            return {
                '@type': 'Person',
                name: stripHtml(member.title.rendered),
                url: `${SITE_URL}${href('artist', { slug: member.slug }, locale)}`,
                ...(positions.length > 0 ? { jobTitle: positions.map(rotuloPosicao).join(', ') } : {}),
            }
        }) : undefined,
                }
}
