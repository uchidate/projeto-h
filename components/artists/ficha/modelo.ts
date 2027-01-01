import type { useLocale, useTranslations } from 'next-intl'
import type { FichaProps } from './tipos'
import { abasDoArtista } from '@/lib/artists/abas'
import { nomesDasAbas } from '@/lib/artists/nomes-das-abas'
import { conteudoTemSecaoGravada, montarSecaoNoHallyuhub } from '@/lib/profiles/secaoNoHallyuhub'
import { formatDate, getWPImage, stripHtml } from '@/lib/utils'
import { intlLocale } from '@/lib/i18n/format'
import { localizePlace } from '@/lib/i18n/place'
import type { Locale } from '@/lib/i18n/config'
import type { WPProduction } from '@/lib/wordpress/types'
import { type NoMapa } from '@/components/artists/MapaConexoes'
import { abrePelasObras, lancamentosDe, temCarreiraEmMusica } from '@/lib/artists/emMusica'
import { temLinhaUnica } from '@/lib/artists/linhaUnica'
import { obrasNaTela, temCarreiraNaTela } from '@/lib/artists/naTela'
import { grafiasAlternativas } from '@/lib/seo/grafias'
import { temMarcosSuficientes, type Marco } from '@/components/artists/MarcosFaixa'
import { anoDe, nota, anosDoPeriodo, ROSA, fasesDe } from './comum'

type Tradutor = ReturnType<typeof useTranslations>
export interface Tradutores { t: Tradutor; tp: Tradutor; tc: Tradutor; locale: ReturnType<typeof useLocale> }

/**
 * Tudo o que a ficha calcula a partir dos dados do artista (fases, marcos, atalhos, mapa de conexões, ordem das abas).
 * Sem JSX: as seções só leem o resultado. Não chama hooks; os tradutores vêm de fora.
 */
export function montarFicha(p: FichaProps, { t, tp, tc, locale }: Tradutores) {
    const { artist, name, image, roleLabels, groups, agency, productions, relatedPosts, relatedArtists, discography, model, magra, nodes, resto, titulos, quiz, lojaMeio, lojaLateral, lojaPremios, discografiaDoGrupo = [], especial, temas } = p
    const accent = ROSA
    const acf = artist.acf ?? {}
    const grupo = groups[0]
    const nomeGrupo = grupo ? stripHtml(grupo.title?.rendered ?? '') : null
    const nomeAgencia = agency ? stripHtml(agency.title?.rendered ?? '') : null
    const { storyChapters, awards, keyMetrics, careerStatement, contentBefore, contentAfter } = model
    // Seção "No HallyuHub" desenhada dos dados, só quando o conteúdo gravado NÃO a traz (migração ficha a ficha; ver ops docs/decisoes/0001).
    const secaoCalculada = conteudoTemSecaoGravada(`${contentBefore} ${contentAfter}`)
        ? null
        : montarSecaoNoHallyuhub({ artistSlug: artist.slug, productions, groups, agency, acf, tituloDe: (p) => stripHtml((p as WPProduction).title?.rendered ?? '') || p.slug })
    const semAnuncio = magra

    const videos = model.videoList
    const spotify = acf.spotify ? String(acf.spotify) : ''
    const temMusica = videos.length > 0 || discography.length > 0 || !!spotify

    const comPoster = productions.map(p => ({ p, img: getWPImage(p._embedded, p.featured_image_url) })).filter(x => x.img)
    const destaques = [...comPoster].sort((a, b) => nota(b.p) - nota(a.p) || anoDe(b.p) - anoDe(a.p)).slice(0, 3)
    const tituloDe = (p: WPProduction) => stripHtml(p.title?.rendered ?? '')

    const fases = fasesDe(storyChapters).map(cap => {
        const anos = cap.flatMap(c => anosDoPeriodo(c.period))
        const periodo = anos.length > 0 ? (Math.min(...anos) === Math.max(...anos) ? String(anos[0]) : `${Math.min(...anos)}–${Math.max(...anos)}`) : cap[0].period
        return { periodo, titulo: cap[0].title, texto: cap[0].description }
    })

    const anoDe4 = (v: unknown) => parseInt(String(v ?? '').match(/\d{4}/)?.[0] ?? '') || 0
    const marcos: Marco[] = [
        anoDe4(acf.debut_date) > 0 && { ano: anoDe4(acf.debut_date), tipo: 'estreia' as const, titulo: t('marcoEstreia') },
        ...storyChapters.flatMap(c => {
            const ano = anosDoPeriodo(c.period)[0]
            return ano ? [{ ano, tipo: 'fase' as const, titulo: c.title, href: '#carreira' }] : []
        }),
        ...awards.flatMap(a => {
            const ano = anoDe4(a.year)
            return ano ? [{ ano, tipo: 'premio' as const, titulo: [a.category, a.title].filter(Boolean).join(' · ') }] : []
        }),
        ...productions.flatMap(p => {
            const ano = anoDe(p)
            const poster = getWPImage(p._embedded, p.featured_image_url)?.src
            return ano ? [{ ano, tipo: 'obra' as const, titulo: tituloDe(p), href: `/productions/${p.slug}`, img: poster }] : []
        }),
    ].filter(Boolean) as Marco[]
    const temMarcos = temMarcosSuficientes(marcos)
    const anosDosMarcos = marcos.map(m => m.ano)
    const anosMarcos = anosDosMarcos.length > 0 ? new Date().getFullYear() - Math.min(...anosDosMarcos) : 0
    const nObras = marcos.filter(m => m.tipo === 'obra').length
    const nPremios = marcos.filter(m => m.tipo === 'premio').length

    const temUniverso = relatedArtists.filter(r => r.id !== artist.id).length > 0 || !!grupo
    const temLer = relatedPosts.length > 0
    const atorPrincipalDaFicha = abrePelasObras(acf.roles, groups.length > 0, lancamentosDe(discography))
    const linhaUnica = temLinhaUnica(lancamentosDe(discography), obrasNaTela(productions), lancamentosDe(discografiaDoGrupo))
    const abas = abasDoArtista({
        linhaUnica,
        ator: atorPrincipalDaFicha, temMusica, musicas: videos.length + discography.length, obras: productions.length,
        premios: awards.length, temCarreira: fases.length > 0, temUniverso, grupo: grupo ? nomeGrupo ?? null : null,
        noticias: Math.min(3, relatedPosts.length),
        naTela: atorPrincipalDaFicha && temCarreiraNaTela(obrasNaTela(productions)),
        emMusica: !atorPrincipalDaFicha && temCarreiraEmMusica(lancamentosDe(discography)),
    }, nomesDasAbas(t))

    const atalhos = [
        temMusica && { id: 'musica', tipo: 'listen' as const, detalhe: discography[0]?.title ?? videos[0]?.title },
        productions.length > 0 && { id: 'obras', tipo: 'watch' as const, detalhe: destaques[0] ? tituloDe(destaques[0].p) : tituloDe(productions[0]) },
        temLer && { id: 'ler', tipo: 'read' as const, detalhe: stripHtml(relatedPosts[0].title?.rendered ?? '') },
        fases.length > 0 && { id: 'carreira', tipo: 'understand' as const, detalhe: t('understandDetail', { count: storyChapters.length }) },
    ].filter(Boolean) as { id: string; tipo: 'listen' | 'watch' | 'read' | 'understand'; detalhe?: string }[]

    const idade = model.age
    // Lugar traduzido (o TMDB manda em inglês). "Cidade" só quando há cidade de fato: com só o país
    // ("South Korea"), a ficha mostrava "Cidade South Korea" (Han Jae-in, 2026-11-20).
    const partesLugar = (localizePlace(acf.birth_place ? String(acf.birth_place) : null, locale as Locale) ?? '').split(',').map(p => p.trim()).filter(Boolean)
    const lugarCurto = partesLugar[0] ?? ''
    const cidade = partesLugar.length > 1 ? partesLugar[0] : ''
    const fatos: [string, string][] = ([
        acf.birth_date ? [t('born'), formatDate(acf.birth_date, intlLocale(locale))] : null,
        cidade ? [t('city'), cidade] : null,
        acf.debut_date ? [t('debutLabel'), String(acf.debut_date).slice(0, 4)] : null,
        nomeAgencia ? [t('agencyLabel'), nomeAgencia] : null,
        nomeGrupo ? [t('groupFact'), nomeGrupo] : null,
    ].filter(Boolean)) as [string, string][]

    const membros = relatedArtists.filter(r => r.id !== artist.id)
    // Mapa de conexões: grupo + integrantes (anel de dentro) e obras com elenco confirmado (anel de fora).
    const nosMapa: NoMapa[] = [
        ...(grupo ? [{ href: `/groups/${grupo.slug}`, label: nomeGrupo ?? '', img: getWPImage(grupo._embedded, grupo.featured_image_url)?.src ?? null, tipo: 'grupo' as const }] : []),
        ...(grupo ? membros.slice(0, 5) : membros.slice(0, 3)).map(r => ({
            href: `/artists/${r.slug}`, label: stripHtml(r.title?.rendered ?? ''), img: getWPImage(r._embedded, r.featured_image_url)?.src ?? null, tipo: 'artista' as const,
        })),
        ...destaques.map(d => ({ href: `/productions/${d.p.slug}`, label: tituloDe(d.p), img: d.img?.src ?? null, tipo: 'obra' as const })),
    ]
    const temMapa = nosMapa.length >= 4
    // O botão de destaque segue a atividade principal (1º papel cadastrado): ator leva às obras, não à música.
    const atorPrincipal = abrePelasObras(acf.roles, groups.length > 0, lancamentosDe(discography))
    const obrasPrimeiro = productions.length > 0 && (atorPrincipal || !temMusica)
    const papelAtual = [...roleLabels.slice(0, 3), ...(nomeGrupo ? [nomeGrupo] : [])].join(' · ')

    // Cantor com carreira solo de verdade: lançamentos, momentos e prêmios numa linha do tempo só.
    const lancamentos = lancamentosDe(discography)
    const emMusica = temCarreiraEmMusica(lancamentos)

    const momentos = storyChapters.flatMap(c => {
        const ano = anosDoPeriodo(c.period)[0]
        return ano ? [{ ano, titulo: c.title, fala: c.quote_text || undefined, quem: c.quote_author || undefined }] : []
    })
    const premiosPorAno = awards.flatMap(a => {
        const ano = parseInt(String(a.year))
        return ano ? [{ ano, categoria: a.category, obra: a.title || undefined, evento: a.event || undefined }] : []
    })

    // Quem vive de atuação ganha "na tela" (linha do tempo + filmografia numa seção só); a faixa de marcos
    // e a tabela repetiam as mesmas obras.
    const obrasDaTela = obrasNaTela(productions)
    const naTela = temCarreiraNaTela(obrasDaTela)
    // As duas seções convivem (idol que atua, atriz que canta); o papel principal só decide qual abre.
    const abreNaTela = atorPrincipal && naTela
    const abreEmMusica = !atorPrincipal && emMusica
    const grafias = naTela || linhaUnica ? grafiasAlternativas(name) : []

    // Grupo, solo e tela num eixo só: toma o lugar das seções de música, obras e carreira.
    return { ...p, accent, locale, t, tp, tc, abas, abreEmMusica, abreNaTela, acf, agency, anoDe4, anosDosMarcos, anosMarcos, artist, atalhos, atorPrincipal, atorPrincipalDaFicha, awards, careerStatement, cidade, comPoster, contentAfter, contentBefore, destaques, discografiaDoGrupo, discography, emMusica, especial, fases, fatos, grafias, groups, grupo, idade, image, keyMetrics, lancamentos, linhaUnica, lojaLateral, lojaMeio, lojaPremios, lugarCurto, magra, marcos, membros, model, momentos, nObras, nPremios, naTela, name, nodes, nomeAgencia, nomeGrupo, nosMapa, obrasDaTela, obrasPrimeiro, papelAtual, partesLugar, premiosPorAno, productions, quiz, relatedArtists, relatedPosts, resto, roleLabels, secaoCalculada, semAnuncio, spotify, storyChapters, temLer, temMapa, temMarcos, temMusica, temUniverso, temas, tituloDe, titulos, videos }
}

export type Ficha = ReturnType<typeof montarFicha>
