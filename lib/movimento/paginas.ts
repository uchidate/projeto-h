/**
 * Páginas "em movimento": a rolagem dá play em vídeos, com texto animado em volta.
 *
 * - `artist` em `/artists/<slug>/movimento`: o vídeo em tela cheia.
 * - `group` em `/groups/<slug>/movimento`: trechos de vídeo intercalados com o conteúdo da ficha.
 * - `tema` em `/especiais/<slug>`: um assunto ou acontecimento, montado em blocos pela própria receita.
 *
 * Nenhuma página está escrita no código. Cada uma é publicada como `pagina.json` + imagens em
 * `wp-content/uploads/movimento/<slug>/`, e `indice.json` lista as que existem. Publicar outra é rodar
 * o comando `publicar` da skill `pagina-em-movimento`, sem deploy. Quem lê é `receitas.ts`.
 * `de` e `ate` vão de 0 a 1 ao longo do vídeo.
 */
export type TipoDePagina = 'artist' | 'group' | 'tema'

export interface Credito { texto: string; fonte: string; licenca: string; licencaUrl: string }
export interface Trecho { de: number; ate: number }

/** Abertura de um capítulo: quem aparece no vídeo, já no primeiro quadro. `retrato` é o quadro usado na capa. */
export interface Capitulo { nome: string; chamada: string; obra: string; retrato: number }

export interface Carta { quadro: number; frente: string; titulo: string; texto: string }
export interface Pergunta { texto: string; opcoes: { rotulo: string; vale: string }[] }
/** `chave` é o que as opções somam; `slug` é o dorama que o resultado indica. */
export interface Resultado { chave: string; quadro: number; nome: string; texto: string; slug: string }

export type Bloco =
    /** `cheio`: o vídeo toma a tela toda, em vez de ficar num quadro dentro da página. */
    | ({ tipo: 'video'; cheio?: boolean; capitulo?: Capitulo } & Trecho)
    | { tipo: 'texto'; olho?: string; titulo: string; paragrafos: string[]; links?: { texto: string; href: string }[] }
    | { tipo: 'linha'; itens: { periodo: string; titulo: string; texto: string }[] }
    | { tipo: 'numeros'; titulo?: string; itens: { valor: string; label: string }[] }
    | { tipo: 'frase'; texto: string; autor: string; fonte: string }
    | { tipo: 'imagem'; url: string; legenda: string; credito: string; fonte?: string }
    | { tipo: 'faixa'; palavras: string[] }
    | { tipo: 'anuncio' }
    /** Para quem assiste: o cartão de um dorama do site, a escolha pelo clima e a lista "já vi". */
    | { tipo: 'dorama'; slug: string; olho: string; titulo: string; texto: string; artista?: string }
    | { tipo: 'humor'; titulo: string; opcoes: { emoji: string; rotulo: string; porque: string; slug: string }[] }
    | { tipo: 'maratona'; titulo: string; doramas: string[] }
    /** Fotos do próprio vídeo (`quadro` é o número dele): cartas que viram, colunas em paralaxe e o teste "qual é o seu". */
    | { tipo: 'cartas'; titulo: string; itens: Carta[] }
    | { tipo: 'mosaico'; titulo?: string; quadros: number[] }
    | { tipo: 'teste'; titulo: string; perguntas: Pergunta[]; resultados: Resultado[] }
    /** O lado cantor: nome do grupo em destaque, foto do vídeo e os clipes oficiais no YouTube. */
    | { tipo: 'palco'; olho?: string; grupo: string; quadro: number; texto: string; href?: string; musicas: { titulo: string; ano: string; de?: string; youtube: string }[] }

/** O que o componente de vídeo precisa. */
export interface Filme {
    nome: string
    /** Palavra gigante da abertura, desenhada atrás da pessoa. */
    palavra: string
    /** Pasta pública com `q/0001.webp` (quadros) e `r/0001.webp` (recortes). */
    imagens: string
    quadros: { total: number; centros: number[]; cortes: number[] }
    /** Momentos em que o cenário vira cor e só a pessoa fica. */
    palcos: (Trecho & { cores: [string, string]; palavra: string })[]
    legendas: (Trecho & { olho: string; titulo: string; texto?: string })[]
}

export interface PaginaEmMovimento extends Filme {
    tipo: TipoDePagina
    slug: string
    creditos: Credito[]
    /** Grupo: o vídeo é cortado em trechos, intercalados com o conteúdo da ficha. */
    trechos?: Record<'chegada' | 'integrantes' | 'juntas' | 'palco', Trecho>
    /** Duas metades do nome, para o bloco que explica o que ele quer dizer. */
    divisa?: [string, string]
    /** De onde saíram as frases das legendas. */
    frases?: { texto: string; url: string }
    /** Tema: linha de apoio abaixo do título, blocos na ordem de leitura e as fontes dos fatos. */
    resumo?: string
    blocos?: Bloco[]
    fontes?: { texto: string; url: string }[]
}

/** O que o cartão de chamada precisa saber, sem baixar a receita inteira. */
export interface ItemDoIndice { tipo: TipoDePagina; slug: string; nome: string; capa: string; artistas?: string[]; doramas?: string[] }

const ehTexto = (v: unknown): v is string => typeof v === 'string' && v.length > 0
const ehHttps = (v: unknown) => ehTexto(v) && v.startsWith('https://')
const ehLista = <T>(v: unknown, cada: (item: T) => boolean): boolean => Array.isArray(v) && v.length > 0 && (v as T[]).every(i => !!i && cada(i))
const ehTrecho = (v: unknown): boolean => {
    const t = v as Trecho | null
    return !!t && typeof t.de === 'number' && typeof t.ate === 'number' && t.de >= 0 && t.de < t.ate && t.ate <= 1
}

const ehSlug = (v: unknown) => ehTexto(v) && /^[a-z0-9-]+$/.test(v)
// Link de bloco é sempre para dentro do site: o de fora vai em `fontes`.
const ehInternos = (v: unknown) => !v || ehLista<{ texto: string; href: string }>(v, l => ehTexto(l.texto) && /^\/[a-z]/.test(l.href))

const ehCapitulo = (c: Capitulo) => [c.nome, c.chamada, c.obra].every(ehTexto) && Number.isInteger(c.retrato) && c.retrato > 0

const ehQuadro = (v: unknown) => Number.isInteger(v) && (v as number) > 0

function ehTeste(perguntas: Pergunta[], resultados: Resultado[]): boolean {
    if (!ehLista<Resultado>(resultados, r => [r.chave, r.nome, r.texto].every(ehTexto) && ehSlug(r.slug) && ehQuadro(r.quadro))) return false
    const chaves = new Set(resultados.map(r => r.chave))
    return ehLista<Pergunta>(perguntas, p => ehTexto(p.texto) && ehLista<{ rotulo: string; vale: string }>(p.opcoes, o => ehTexto(o.rotulo) && chaves.has(o.vale)))
}

/** Os doramas que os blocos citam, para o servidor buscar de uma vez. */
export function doramasDaPagina(blocos: Bloco[]): string[] {
    return [...new Set(blocos.flatMap(b => b.tipo === 'dorama' ? [b.slug] : b.tipo === 'humor' ? b.opcoes.map(o => o.slug) : b.tipo === 'maratona' ? b.doramas : b.tipo === 'teste' ? b.resultados.map(r => r.slug) : []))]
}

function ehBloco(b: Bloco): boolean {
    switch (b.tipo) {
        case 'video': return ehTrecho(b) && (!b.capitulo || ehCapitulo(b.capitulo))
        case 'texto': return ehTexto(b.titulo) && ehLista<string>(b.paragrafos, ehTexto) && ehInternos(b.links)
        case 'dorama': return ehSlug(b.slug) && [b.olho, b.titulo, b.texto].every(ehTexto) && (!b.artista || ehSlug(b.artista))
        case 'humor': return ehTexto(b.titulo) && ehLista<{ emoji: string; rotulo: string; porque: string; slug: string }>(b.opcoes, o => [o.emoji, o.rotulo, o.porque].every(ehTexto) && ehSlug(o.slug))
        case 'maratona': return ehTexto(b.titulo) && ehLista<string>(b.doramas, ehSlug)
        case 'linha': return ehLista<{ periodo: string; titulo: string; texto: string }>(b.itens, i => [i.periodo, i.titulo, i.texto].every(ehTexto))
        case 'numeros': return ehLista<{ valor: string; label: string }>(b.itens, i => ehTexto(i.valor) && ehTexto(i.label))
        case 'frase': return ehTexto(b.texto) && ehTexto(b.autor) && ehHttps(b.fonte)
        case 'imagem': return ehHttps(b.url) && ehTexto(b.legenda) && ehTexto(b.credito) && (!b.fonte || ehHttps(b.fonte))
        case 'faixa': return ehLista<string>(b.palavras, ehTexto)
        case 'cartas': return ehTexto(b.titulo) && ehLista<Carta>(b.itens, c => ehQuadro(c.quadro) && [c.frente, c.titulo, c.texto].every(ehTexto))
        case 'mosaico': return ehLista<number>(b.quadros, ehQuadro)
        case 'teste': return ehTexto(b.titulo) && ehTeste(b.perguntas, b.resultados)
        case 'palco': return ehTexto(b.grupo) && ehTexto(b.texto) && ehQuadro(b.quadro) && (!b.href || /^\/[a-z]/.test(b.href))
            && ehLista<{ titulo: string; ano: string; youtube: string }>(b.musicas, m => ehTexto(m.titulo) && ehTexto(m.ano) && /^[\w-]{11}$/.test(m.youtube))
        case 'anuncio': return true
        default: return false
    }
}

function temFilme(p: PaginaEmMovimento): boolean {
    const q = p.quadros
    if (!ehTexto(p.palavra) || !ehHttps(p.imagens) || !q || !(q.total > 1) || q.centros?.length !== q.total || !Array.isArray(q.cortes)) return false
    if (!Array.isArray(p.palcos) || !p.palcos.every(s => ehTrecho(s) && s.cores?.length === 2 && ehTexto(s.palavra))) return false
    if (!Array.isArray(p.legendas) || !p.legendas.every(l => ehTrecho(l) && ehTexto(l.titulo))) return false
    // Sem crédito não se publica vídeo de terceiro.
    return ehLista<Credito>(p.creditos, c => ehTexto(c.texto) && ehTexto(c.licenca) && ehHttps(c.fonte) && ehHttps(c.licencaUrl))
}

/** A receita é um arquivo publicado à mão: se estiver quebrada, a página não existe (em vez de quebrar). */
export function lerPagina(dado: unknown): PaginaEmMovimento | null {
    const p = dado as PaginaEmMovimento | null
    if (!p || !ehTexto(p.slug) || !ehTexto(p.nome)) return null
    if (p.frases && !ehHttps(p.frases.url)) return null
    if (p.tipo === 'artist') return temFilme(p) ? p : null
    if (p.tipo === 'group') return temFilme(p) && (['chegada', 'integrantes', 'juntas', 'palco'] as const).every(n => ehTrecho(p.trechos?.[n])) ? p : null
    if (p.tipo !== 'tema') return null
    // Tema pode não ter vídeo, mas nunca fica sem fonte.
    if (!ehLista<Bloco>(p.blocos, ehBloco) || !ehLista<{ texto: string; url: string }>(p.fontes, f => ehTexto(f.texto) && ehHttps(f.url))) return null
    return p.blocos!.some(b => ['video', 'cartas', 'mosaico', 'teste', 'palco'].includes(b.tipo)) && !temFilme(p) ? null : p
}

export function lerIndice(dado: unknown): ItemDoIndice[] {
    if (!Array.isArray(dado)) return []
    return (dado as ItemDoIndice[]).filter(i => ['artist', 'group', 'tema'].includes(i?.tipo) && ehTexto(i.slug) && ehTexto(i.nome) && ehHttps(i.capa))
}

/** O recorte só é desenhado na abertura e nos palcos; fora disso nem é baixado. */
export function usaRecorte(progresso: number, palcos: Filme['palcos']): boolean {
    return progresso < 0.11 || palcos.some(p => progresso > p.de - 0.03 && progresso < p.ate + 0.03)
}

/**
 * Ordem de download: um quadro a cada 4 (a página já abre), depois a cada 2, depois o resto.
 * Em tela estreita ou com economia de dados, para no "a cada 2".
 */
export function ordemDeCarga(total: number, completo: boolean): { inicial: number[]; resto: number[] } {
    const todos = Array.from({ length: total }, (_, i) => i)
    const inicial = todos.filter(i => i % 4 === 0 || i === total - 1)
    const meio = todos.filter(i => i % 4 === 2 && i !== total - 1)
    const impares = completo ? todos.filter(i => i % 2 === 1 && i !== total - 1) : []
    return { inicial, resto: [...meio, ...impares] }
}
