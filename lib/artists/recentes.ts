/** O que a pessoa abriu (artistas, grupos, séries e matérias), guardados só no navegador (sem login e sem ir para o servidor). */
export interface Recente { slug: string; nome: string; foto: string | null; papel: string | null; /** Ausente = artista (registros antigos). */ tipo?: 'grupo' | 'producao' | 'artigo'; /** Só artigos: slug da categoria principal, para o destaque da lista do blog. */ categoria?: string
    /** Quando foi aberto pela última vez (ms). Ausente nos registros antigos. */
    em?: number
    /** Só artigos: quanto do texto já passou pela tela, de 0 a 100. */
    lido?: number
    /** Idioma da página aberta: `papel` é texto traduzido e não deve aparecer em outro. */
    idioma?: string }

export type Tipo = 'artista' | 'grupo' | 'producao' | 'artigo'
export const tipoDe = (r: Recente): Tipo => r.tipo ?? 'artista'
const mesmo = (a: Recente, b: { slug: string; tipo?: Recente['tipo'] }) => a.slug === b.slug && a.tipo === b.tipo

/** Abaixo disso a leitura nem começou; a partir daqui a matéria está lida. */
export const LEITURA = { comecou: 10, terminou: 90 }
export const pelaMetade = (r: Recente) => r.tipo === 'artigo' && (r.lido ?? 0) >= LEITURA.comecou && (r.lido ?? 0) < LEITURA.terminou

/**
 * O que a faixa mostra: matéria lida até o fim sai (não há o que continuar). O destaque é a leitura pela
 * metade mais recente; sem ela, o último item do assunto da página; sem isso, o último de todos.
 */
export function paraContinuar(lista: Recente[], preferido?: Tipo): Recente[] {
    const abertos = lista.filter(r => !(r.tipo === 'artigo' && (r.lido ?? 0) >= LEITURA.terminou))
    const destaque = abertos.find(pelaMetade) ?? abertos.find(r => tipoDe(r) === preferido) ?? abertos[0]
    return destaque ? [destaque, ...abertos.filter(r => r !== destaque)] : []
}

const CHAVE_RECENTES = 'hh:recentes:v1'
// Por tipo: antes eram 8 vagas para tudo, e as matérias empurravam artistas e séries para fora.
const LIMITE = 8

const EVENTO = 'hh:recentes'

/** Texto cru guardado (ou vazio): estável entre leituras, para servir de snapshot ao React. */
export function lerRecentesCru(): string {
    try { return window.localStorage.getItem(CHAVE_RECENTES) ?? '' } catch { return '' }
}

export function interpretarRecentes(cru: string): Recente[] {
    try {
        const lista = cru ? JSON.parse(cru) : []
        return Array.isArray(lista) ? lista.filter(r => r && typeof r.slug === 'string' && typeof r.nome === 'string') : []
    } catch { return [] }
}

function lerRecentes(): Recente[] {
    return interpretarRecentes(lerRecentesCru())
}

/** Avisa quem está lendo (mesma aba via evento próprio, outras abas via `storage`). */
export function assinarRecentes(aoMudar: () => void): () => void {
    window.addEventListener('storage', aoMudar)
    window.addEventListener(EVENTO, aoMudar)
    return () => { window.removeEventListener('storage', aoMudar); window.removeEventListener(EVENTO, aoMudar) }
}

function gravar(lista: Recente[]): void {
    try {
        window.localStorage.setItem(CHAVE_RECENTES, JSON.stringify(lista))
        window.dispatchEvent(new Event(EVENTO))
    } catch { /* armazenamento bloqueado: o recurso simplesmente não aparece */ }
}

export function registrarVisita(item: Recente, agora = Date.now()): void {
    const lista = lerRecentes()
    const lido = lista.find(r => mesmo(r, item))?.lido
    const novo: Recente = { ...item, em: agora, ...(lido ? { lido } : {}) }
    const vagas = new Map<Tipo, number>()
    gravar([novo, ...lista.filter(r => !mesmo(r, item))].filter(r => {
        const n = (vagas.get(tipoDe(r)) ?? 0) + 1
        vagas.set(tipoDe(r), n)
        return n <= LIMITE
    }))
}

/** Só avança: voltar ao topo para reler o título não apaga onde a pessoa chegou. */
export function registrarLeitura(slug: string, lido: number): void {
    const lista = lerRecentes()
    const antes = lista.find(r => mesmo(r, { slug, tipo: 'artigo' }))
    if (!antes || lido <= (antes.lido ?? 0)) return
    gravar(lista.map(r => (r === antes ? { ...r, lido: Math.min(100, Math.round(lido)) } : r)))
}

export function esquecer(item: Recente): void {
    gravar(lerRecentes().filter(r => !mesmo(r, item)))
}

export function limparRecentes(): void {
    try { window.localStorage.removeItem(CHAVE_RECENTES); window.dispatchEvent(new Event(EVENTO)) } catch { /* idem */ }
}
