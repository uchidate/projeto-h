import type { useLocale, useTranslations } from 'next-intl'
import type { FichaProps } from './tipos'
import { labelsFor } from '@/lib/i18n/labels'
import { type NoMapa } from '@/components/artists/MapaConexoes'
import { extractYoutubeId, getWPImage, stripHtml } from '@/lib/utils'
import { rotuloDaPosicao } from '@/lib/constants/rotulo-posicao'
import { toMemberSummary } from '@/lib/artists/memberSummary'
import { linhasIntegrantes } from '@/lib/seo/integrantes'
import { type MembroRapido } from '@/components/groups/VerRapido'
import { intlLocale } from '@/lib/i18n/format'
import type { WPArtist } from '@/lib/wordpress/types'

type Tradutor = ReturnType<typeof useTranslations>
export interface Tradutores { t: Tradutor; tPos: Tradutor; locale: ReturnType<typeof useLocale> }

/**
 * Tudo o que a ficha do grupo calcula a partir dos dados (abas, marcos, mapa, formação...). Sem JSX e sem hooks:
 * as seções só leem o resultado; os tradutores e o idioma vêm de fora.
 */
export function montarFicha(p: FichaProps, { t, tPos, locale }: Tradutores) {
    const { group, model, activeMembers, formerMembers, formerSemFicha, memberPositions, relatedGroups, relatedPosts, discography, soloReleases, agencyName, generation, magra, nodes, resto , quiz, lojaLateral, agenda } = p
    const labels = labelsFor(locale)
    const rotuloPosicao = (pos: string) => rotuloDaPosicao(tPos, pos)
    const accent = model.accent
    const { name, acf, contentBefore, contentAfter, videoList } = model
    const spotify = acf.spotify ?? ''
    const temMusica = videoList.length > 0 || discography.length > 0 || !!spotify
    const capitulos = acf.story_chapters ?? []
    const metricas = (acf.key_metrics ?? []).filter(m => m.value && m.label)
    const temCarreira = capitulos.length > 0 || metricas.length >= 3
    const temFandom = activeMembers.length > 1 || !!acf.color
    const linhas = linhasIntegrantes(activeMembers.map(toMemberSummary), memberPositions, undefined, rotuloPosicao)
    const linhaDe = (slug: string) => linhas.find(l => l.slug === slug)
    const textosRapido = { abrir: t('quickView'), idade: t('quickAge'), nascimento: t('quickBorn'), noGrupo: t('quickRole'), ficha: t('quickProfile'), fechar: t('quickClose') }
    /** O essencial do integrante, só com o que a ficha tem. */
    const rapido = (m: WPArtist): MembroRapido => {
        const nascimento = String(m.acf?.birth_date ?? '').replace(/\D/g, '')
        const idade = linhaDe(m.slug)?.idade
        return {
            slug: m.slug,
            nome: stripHtml(m.title?.rendered ?? ''),
            hangul: m.acf?.name_hangul,
            foto: getWPImage(m._embedded, m.featured_image_url)?.src,
            idade: idade != null ? t('years', { count: idade }) : null,
            nascimento: nascimento.length === 8
                ? new Intl.DateTimeFormat(intlLocale(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(+nascimento.slice(0, 4), +nascimento.slice(4, 6) - 1, +nascimento.slice(6, 8)))
                : null,
            posicao: (memberPositions[m.slug] ?? []).map(rotuloPosicao).join(t('positionSep')) || null,
        }
    }
    const citacao = capitulos.find(c => c.quote_text && c.quote_author)
    const semAnuncio = magra
    const nomeDoGrupo = name
    const nosMapa: NoMapa[] = [
        ...activeMembers.slice(0, 7).map(m => ({ href: `/artists/${m.slug}`, label: stripHtml(m.title?.rendered ?? ''), img: getWPImage(m._embedded, m.featured_image_url)?.src ?? null, tipo: 'artista' as const })),
        ...relatedGroups.filter(g => g.acf?.active !== false && !g.acf?.disbandment_date).slice(0, 3).map(g => ({ href: `/groups/${g.slug}`, label: stripHtml(g.title?.rendered ?? ''), img: getWPImage(g._embedded, g.featured_image_url)?.src ?? null, tipo: 'grupo' as const, anel: 'fora' as const })),
    ]
    const clipes = videoList.map(v => ({ ...v, id: extractYoutubeId(v.url) })).filter((v): v is typeof v & { id: string } => !!v.id).slice(0, 3)
    const porIntegrante = activeMembers.filter(m => getWPImage(m._embedded, m.featured_image_url)).slice(0, 3)
    const hits = (acf.hits ?? []).map(h => ({ ...h, id: extractYoutubeId(h.url) })).filter((h): h is typeof h & { id: string } => !!h.id).slice(0, 3)
    // Os hits não repetem clipes já listados na trilha "Por um clipe".
    const clipesSemHit = hits.length >= 2 ? clipes.filter(c => !hits.some(h => h.id === c.id)) : clipes
    const trilhas = [hits.length >= 2, porIntegrante.length >= 2, clipesSemHit.length >= 2].filter(Boolean).length
    const comeceAqui = trilhas >= 2
    const foraDoGrupo = activeMembers.filter(m => (soloReleases[m.slug] ?? []).length > 0).slice(0, 5)
    const temFormacao = formerMembers.length + formerSemFicha.length > 0

    const abas = [
        activeMembers.length > 0 && { href: '#membros', label: t('tabs.membros') },
        temMusica && { href: '#musica', label: t('tabs.musica') },
        temCarreira && { href: '#carreira', label: t('tabs.carreira') },
        temFandom && { href: '#fandom', label: t('tabs.fandom') },
        relatedPosts.length > 0 && { href: '#ler', label: t('tabs.ler') },
    ].filter(Boolean) as { href: string; label: string }[]

    const ficha: [string, string][] = ([
        acf.type && [t('type'), labels.groupType(acf.type)],
        acf.fandom_name && [t('fandomFact'), acf.fandom_name],
        generation && [t('generation'), generation],
        agencyName && [t('agency'), agencyName],
        acf.name_meaning && [t('meaning'), acf.name_meaning],
    ].filter(Boolean)) as [string, string][]
    return { ...p, abas, accent, acf, activeMembers, agencyName, agenda, capitulos, citacao, clipes, clipesSemHit, comeceAqui, contentAfter, contentBefore, discography, ficha, foraDoGrupo, formerMembers, formerSemFicha, generation, group, hits, labels, linhaDe, linhas, lojaLateral, magra, memberPositions, metricas, model, name, nodes, nomeDoGrupo, nosMapa, porIntegrante, quiz, rapido, relatedGroups, relatedPosts, resto, rotuloPosicao, semAnuncio, soloReleases, spotify, t, tPos, temCarreira, temFandom, temFormacao, temMusica, textosRapido, trilhas, videoList }
}

export type Ficha = ReturnType<typeof montarFicha>
