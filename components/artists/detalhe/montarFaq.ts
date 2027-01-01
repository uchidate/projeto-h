import type { Locale } from '@/lib/i18n/config'
import type { useTranslations } from 'next-intl'
import type { WPGroup, WPProduction } from '@/lib/wordpress/types'
import type { EntityFAQItem } from '@/components/seo/EntityFAQ'
import type { buildArtistProfileModel } from '@/lib/profiles/artistProfile'
import { formatDate, stripHtml } from '@/lib/utils'
import { intlLocale } from '@/lib/i18n/format'
import { placeWithPreposition } from '@/lib/i18n/place'

type Modelo = ReturnType<typeof buildArtistProfileModel>

interface Entrada {
    t: ReturnType<typeof useTranslations<'profile'>>
    locale: Locale
    name: string
    acf: Modelo['acf']
    age: Modelo['age']
    roleLabels: string[]
    latestChapter: Modelo['storyChapters'][number] | null
    birthPlace: string | undefined | null
    bioLead: string | null
    primaryGroupName: string | null
    agencyName: string | null
    groups: WPGroup[]
    productions: WPProduction[]
}

/** Perguntas e respostas da ficha (FAQPage no JSON-LD): até 6, só as que têm dado. */
export function montarFaqDoArtista({ t, locale, name, acf, age, roleLabels, latestChapter, birthPlace, bioLead, primaryGroupName, agencyName, groups, productions }: Entrada): EntityFAQItem[] {
    return [
        {
            // A primeira frase da bio responde "quem é" de verdade. O texto
            // genérico ("aparece no site em um perfil...") virava a resposta
            // do FAQPage no JSON-LD e não respondia nada.
            question: t('artist.faq.whoQ', { name }),
            answer: bioLead || t('artist.faq.whoA', {
                name,
                extra: (roleLabels.length > 0 ? t('artist.faq.whoARoles', { roles: roleLabels.join(', ') }) : '')
                    + (primaryGroupName ? t('artist.faq.whoAGroup', { group: primaryGroupName }) : ''),
            }),
        },
        // Pergunta que as buscas fazem ("fulana nasceu onde", "é de qual país"),
        // no lugar de "Quais recordes...", cuja resposta era a métrica crua.
        birthPlace
            ? {
                question: t('artist.faq.birthPlaceQ', { name }),
                answer: t('artist.faq.birthPlaceA', { name, place: placeWithPreposition(birthPlace, locale) }),
            }
            : null,
        latestChapter
            ? {
                question: t('artist.faq.latestQ', { name }),
                answer: t('artist.faq.latestA', { period: latestChapter.period, title: latestChapter.title, description: latestChapter.description }),
            }
            : null,
        acf.birth_date
            ? {
                question: t('artist.faq.birthQ', { name }),
                answer: acf.death_date
                    ? t('artist.faq.birthDeathA', {
                        name,
                        birth: formatDate(acf.birth_date, intlLocale(locale)),
                        death: formatDate(acf.death_date, intlLocale(locale)),
                        age: age != null ? t('artist.faq.ageAtDeath', { age }) : '',
                    })
                    : t('artist.faq.birthA', {
                        name,
                        birth: formatDate(acf.birth_date, intlLocale(locale)),
                        age: age != null ? t('artist.faq.ageNow', { age }) : '',
                    }),
            }
            : null,
        primaryGroupName
            ? {
                question: t('artist.faq.groupQ', { name }),
                answer: t('artist.faq.groupA', { name, groups: groups.map(group => stripHtml(group.title.rendered)).join(', ') }),
            }
            : null,
        agencyName
            ? {
                question: t('artist.faq.agencyQ', { name }),
                answer: t('artist.faq.agencyA', { name, agency: agencyName }),
            }
            : null,
        productions.length > 0
            ? {
                question: t('artist.faq.filmographyQ', { name }),
                answer: t('artist.faq.filmographyA', { name, count: productions.length }),
            }
            : null,
    ].filter(Boolean).slice(0, 6) as EntityFAQItem[]
}
