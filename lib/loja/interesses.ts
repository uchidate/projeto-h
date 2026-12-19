/**
 * Interesses do visitante na loja, guardados SÓ no navegador dele (localStorage): quais produtos abriu por último
 * e de que categorias. Serve para a faixa "Continue de onde parou" e "Mais de … pra você". Não há cookie nem
 * identificação; ao montar as faixas o navegador pede ao site os produtos por número, como numa página qualquer.
 */
const CHAVE = 'hh:loja:interesses:v1'
const MAX_RECENTES = 12

export interface Interesses {
    recentes: number[]
    categorias: Record<string, number>
}

const VAZIO: Interesses = { recentes: [], categorias: {} }

export function lerInteresses(): Interesses {
    try {
        const bruto = JSON.parse(localStorage.getItem(CHAVE) ?? 'null')
        if (!bruto || typeof bruto !== 'object') return VAZIO
        const recentes = Array.isArray(bruto.recentes) ? bruto.recentes.filter((x: unknown): x is number => Number.isInteger(x)).slice(0, MAX_RECENTES) : []
        const categorias: Record<string, number> = {}
        if (bruto.categorias && typeof bruto.categorias === 'object') {
            for (const [k, v] of Object.entries(bruto.categorias)) if (typeof v === 'number' && /^[a-z0-9_-]{1,40}$/.test(k)) categorias[k] = v
        }
        return { recentes, categorias }
    } catch { return VAZIO }
}

/** Anota o clique num produto: sobe para o começo dos recentes e soma um à categoria dele. */
export function registrarInteresse({ id, categoria }: { id: number; categoria?: string | null }) {
    try {
        const atual = lerInteresses()
        const categorias = { ...atual.categorias }
        if (categoria && /^[a-z0-9_-]{1,40}$/.test(categoria)) categorias[categoria] = (categorias[categoria] ?? 0) + 1
        const recentes = [id, ...atual.recentes.filter(x => x !== id)].slice(0, MAX_RECENTES)
        localStorage.setItem(CHAVE, JSON.stringify({ recentes, categorias }))
    } catch { /* modo privado ou sem armazenamento: simplesmente não lembra */ }
}

/** Categoria que o visitante mais abriu, só se já abriu pelo menos duas vezes (uma só é acaso). */
export function categoriaPreferida(i: Interesses): string | null {
    const [melhor] = Object.entries(i.categorias).sort((a, b) => b[1] - a[1])
    return melhor && melhor[1] >= 2 ? melhor[0] : null
}
