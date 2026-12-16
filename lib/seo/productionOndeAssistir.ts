import { metaDescription } from '@/lib/seo/metaDescription'

/**
 * Título e descrição das fichas de produção com a intenção "onde assistir".
 *
 * EXPERIMENTO (um por vez, ver docs do item da fila "Título e descrição das fichas com onde assistir"):
 * - Hipótese: o título (sem a marca) com "onde assistir, elenco e sinopse" e a descrição com a resposta para o Brasil
 *   sobem o CTR das fichas, sem perder posição.
 * - Início: data do deploy desta mudança (registrar no item da fila). Leituras: 7 dias, 28 dias e a
 *   revisão mensal (~dia 10), no Search Console, comparando com novembro/2026.
 * - Métrica: cliques e CTR por ficha (GSC). Ampliar em ondas (ver abaixo), sempre depois do número.
 */
/**
 * Ondas (dados do Search Console, 16/11 a 13/12/2026; cliques em 28 dias):
 * 1. Piloto, as duas de maior tráfego (442 e 155 cliques).
 * 2. As oito seguintes por cliques, só depois de 7 dias sem regressão (indexação, posição, erros).
 * 3. O catálogo inteiro, só depois de 28 dias com CTR melhor que novembro nas fichas da onda 1.
 * Avançar = mudar `ONDA_ATUAL` num PR pequeno, com o número do painel no texto do PR.
 */
export const ONDA_1 = new Set([
    'o-retorno-de-um-gangster-no-ensino-medio',
    'a-batalha-dos-destinos',
])
export const ONDA_2 = new Set([
    'mignon', 'mask', 'the-genius', 'shark-the-storm',
    'olhos-angelicais', 'luck-key', 'love-in-disguise', 'our-beautiful-summer',
])
// 16/12/2026: o dono decidiu ir direto ao catálogo, sem esperar a leitura do piloto (comparação só com novembro).
export const ONDA_ATUAL: 1 | 2 | 3 = 3

export function usaPadraoOndeAssistir(slug: string, onda: 1 | 2 | 3 = ONDA_ATUAL): boolean {
    if (onda >= 3) return true
    return ONDA_1.has(slug) || (onda >= 2 && ONDA_2.has(slug))
}

/** Formata uma mensagem do namespace `entity.production.seo` (injetado: puro e testável). */
export type Fmt = (key: string, vars?: Record<string, string | number>) => string

/**
 * Limite do `<title>` antes de o Google cortar (~60 caracteres visíveis; 65 aguenta nomes de obra sem perder
 * "onde assistir"). O título das fichas do experimento sai SEM " | HallyuHub" (decisão do dono, 16/12/2026):
 * a marca custava 12 caracteres e obrigava a cortar "sinopse". Registrar isso na leitura do experimento.
 */
const TITULO_MAX = 65

/** Do mais completo ao mais curto: o primeiro que cabe vence; nenhum cabendo, o mais curto. */
export function tituloOndeAssistir(titulo: string, ano: string | number | undefined, fmt: Fmt): string {
    const vars = { title: titulo, year: ano ?? '' }
    const semAno = (s: string) => s.replace(/\s*[(（]\s*[)）]/, '')
    const variantes = ['titleFull', 'titleMid', 'titleShort'].map(k => {
        const s = fmt(k, vars)
        return ano ? s : semAno(s)
    })
    return variantes.find(v => v.length <= TITULO_MAX) ?? variantes[variantes.length - 1]
}

export interface DadosDescricao {
    titulo: string
    ano?: string | number
    tipo: string
    episodios?: number
    /** `undefined`: sem informação do JustWatch (não afirma nada sobre o Brasil). */
    brasil?: string[]
    elenco?: string[]
}

export function descricaoOndeAssistir(d: DadosDescricao, fmt: Fmt, max = 155): string {
    const episodes = d.episodios && d.episodios > 0 ? fmt('descEpisodes', { count: d.episodios }) : ''
    let base = fmt('descBase', { title: d.titulo, year: d.ano ?? '', type: d.tipo, episodes })
    if (!d.ano) base = base.replace(/\s*[(（]\s*[)）]/, '')
    const onde = d.brasil === undefined ? ''
        : d.brasil.length > 0 ? fmt('descBr', { platforms: d.brasil.slice(0, 3).join(', ') })
        : fmt('descNoBr')
    const elenco = d.elenco && d.elenco.length > 0 ? fmt('descCast', { names: d.elenco.slice(0, 3).join(', ') }) : ''
    const completa = `${base}${onde}${elenco}`
    return completa.length <= max ? completa : metaDescription(`${base}${onde}`, max)
}

/** Resposta da pergunta "Onde assistir X?": Brasil primeiro; nunca promete o que não foi confirmado. */
export function respostaOndeAssistir(
    titulo: string,
    brasil: string[] | undefined,
    plataformasCatalogo: string[],
    fmt: Fmt,
): string | null {
    if (brasil && brasil.length > 0) return fmt('watchBr', { title: titulo, platforms: brasil.slice(0, 4).join(', ') })
    if (brasil) return fmt('watchNoBr', { title: titulo })
    if (plataformasCatalogo.length > 0) return fmt('watchCatalog', { title: titulo, platforms: plataformasCatalogo.join(', ') })
    return null
}
