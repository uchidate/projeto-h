import { stripHtml } from '@/lib/utils'

/**
 * Seção "No HallyuHub" da ficha de artista, montada a partir dos dados.
 *
 * Até aqui ela vinha gravada como HTML no fim do conteúdo (div.hh-secao), gerada por script: era ~69% do texto de uma ficha,
 * ia inteira para a tradução por modelo e podia ficar desatualizada em relação ao elenco. Aqui ela é calculada do que a página
 * já recebe (obras com elenco e ano, grupos, agência, redes e vídeos). Ver docs/decisoes/0001-conteudo-em-camadas.md (ops).
 *
 * Só entra na página quando o conteúdo gravado NÃO tem a seção: enquanto ela existir no texto, nada muda para o leitor, e a
 * migração acontece ficha a ficha.
 */

/** Quantas obras ficam à vista; o resto vai atrás de "ver mais" (continua no HTML, então os links seguem rastreáveis). */
export const OBRAS_VISIVEIS = 10

export type ObraDaSecao = { slug: string; titulo: string; ano: number | null; papel: string }
export type LinkDaSecao = { url: string; titulo: string }

export type SecaoNoHallyuhub = {
    obras: ObraDaSecao[]
    /** `ex`: o artista saiu do grupo (o grupo o lista em `former_member_slugs`): a frase é "foi integrante", não "é". */
    grupos: Array<{ slug: string; nome: string; ex: boolean }>
    agencia: { slug: string; nome: string } | null
    instagram: string | null
    wikipedia: string | null
    videos: LinkDaSecao[]
}

type ProducaoMin = { slug: string; acf?: { year?: number | string | null } | null; production_cast?: Array<{ slug: string; role?: string }> | null }
type EntidadeMin = { slug: string; title?: { rendered?: string } | null; acf?: object | null }

/** O conteúdo gravado ainda traz a seção? Então ela segue como está e o componente não se desenha (sem duplicar). */
export function conteudoTemSecaoGravada(html: string | null | undefined): boolean {
    return /class="hh-secao"/.test(html ?? '')
}

const anoDe = (p: ProducaoMin): number | null => {
    const n = Number(p.acf?.year)
    return Number.isFinite(n) && n > 0 ? n : null
}

/** Grupo dissolvido: `disbandment_date` ("YYYYMMDD" ou "YYYY-MM-DD") já passou. Em grupo dissolvido todo integrante "foi integrante". */
export function grupoDissolvido(grupo: EntidadeMin, hoje: Date = new Date()): boolean {
    const bruto = String((grupo.acf as { disbandment_date?: string | null } | null | undefined)?.disbandment_date ?? '').replace(/\D/g, '')
    if (bruto.length < 8) return false
    const data = new Date(`${bruto.slice(0, 4)}-${bruto.slice(4, 6)}-${bruto.slice(6, 8)}T00:00:00Z`)
    return !Number.isNaN(data.getTime()) && data.getTime() <= hoje.getTime()
}

/**
 * Grupo inativo: `active` = 0. As seções gravadas antes do site desenhá-las seguiam esta regra: em 143 fichas, os 55 grupos
 * inativos aparecem como "foi integrante" e nenhum como "é integrante".
 */
export function grupoInativo(grupo: EntidadeMin): boolean {
    const ativo = (grupo.acf as { active?: unknown } | null | undefined)?.active
    return ativo === '0' || ativo === 0 || ativo === false
}

/** O artista saiu do grupo? Ou o grupo lista o artista entre os ex-integrantes ("slug" ou "slug|Nome"), ou o grupo foi dissolvido ou está inativo. */
export function saiuDoGrupo(grupo: EntidadeMin, artistSlug: string): boolean {
    if (grupoDissolvido(grupo) || grupoInativo(grupo)) return true
    const alvo = artistSlug.trim().toLowerCase()
    const lista = (grupo.acf as { former_member_slugs?: string[] | null } | null | undefined)?.former_member_slugs ?? []
    return lista.some((e) => String(e).split('|')[0].trim().toLowerCase() === alvo)
}

const urlHttp = (v: unknown): string | null => (typeof v === 'string' && /^https?:\/\//i.test(v.trim()) ? v.trim() : null)

export function wikipediaDe(titulo: unknown): string | null {
    if (typeof titulo !== 'string' || !titulo.trim()) return null
    return `https://en.wikipedia.org/wiki/${encodeURIComponent(titulo.trim().replace(/ /g, '_')).replace(/%2C/g, ',').replace(/%28/g, '(').replace(/%29/g, ')')}`
}

/** Obras do artista, da mais recente para a mais antiga; empate pela ordem em que o elenco as traz. */
export function montarSecaoNoHallyuhub({ artistSlug, productions, groups, agency, acf, tituloDe = (p) => p.slug }: {
    artistSlug: string
    productions: ProducaoMin[]
    groups: EntidadeMin[]
    agency?: EntidadeMin | null
    acf?: Record<string, unknown> | null
    tituloDe?: (p: ProducaoMin) => string
}): SecaoNoHallyuhub {
    const a = acf ?? {}
    const obras = productions
        .map((p, ordem) => ({ p, ordem }))
        .sort((x, y) => (anoDe(y.p) ?? 0) - (anoDe(x.p) ?? 0) || x.ordem - y.ordem)
        .map(({ p }) => ({
            slug: p.slug,
            titulo: tituloDe(p),
            ano: anoDe(p),
            papel: (p.production_cast ?? []).find((c) => c.slug === artistSlug)?.role?.trim() ?? '',
        }))
    const videos = (Array.isArray(a.videos) ? a.videos : [])
        .map((v) => ({ url: urlHttp((v as { url?: unknown })?.url), titulo: String((v as { title?: unknown })?.title ?? '').trim() }))
        .filter((v): v is LinkDaSecao => v.url !== null)
        .map((v) => ({ url: v.url, titulo: v.titulo || v.url }))
    return {
        obras,
        grupos: groups.map((g) => ({ slug: g.slug, nome: stripHtml(g.title?.rendered ?? '') || g.slug, ex: saiuDoGrupo(g, artistSlug) })),
        agencia: agency ? { slug: agency.slug, nome: stripHtml(agency.title?.rendered ?? '') || agency.slug } : null,
        instagram: urlHttp(a.instagram),
        wikipedia: wikipediaDe(a.wikipedia_title),
        videos,
    }
}

/** A seção só vale a pena se tiver o que mostrar. */
export const secaoTemConteudo = (s: SecaoNoHallyuhub): boolean =>
    s.obras.length > 0 || s.grupos.length > 0 || s.agencia !== null || s.instagram !== null || s.wikipedia !== null || s.videos.length > 0

/** Parte à vista e parte atrás de "ver mais". */
export function dividirObras(obras: ObraDaSecao[], visiveis = OBRAS_VISIVEIS): { visiveis: ObraDaSecao[]; resto: ObraDaSecao[] } {
    return { visiveis: obras.slice(0, visiveis), resto: obras.slice(visiveis) }
}
