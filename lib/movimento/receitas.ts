import { WP_API_URL } from '@/lib/wordpress/config'
import { WP_CACHE_TAGS } from '@/lib/wordpress/cache'
import { lerIndice, lerPagina, type ItemDoIndice, type PaginaEmMovimento, type TipoDePagina } from './paginas'

// Pelo mesmo endereço do WordPress que o resto do site usa (no servidor, a rede interna).
const BASE = `${WP_API_URL.replace(/\/wp-json\/?$/, '')}/wp-content/uploads/movimento`

async function baixar(caminho: string): Promise<unknown> {
    try {
        // 6 h (era 10 min): o índice entra em toda ficha (artista, grupo, produção) e o Next usa o MENOR revalidate da página,
        // então estes 600 s seguravam o cache das fichas em 10 min. Publicar página especial: revalidar a tag movimento (/api/revalidate).
        const res = await fetch(`${BASE}/${caminho}`, { next: { revalidate: 21600, tags: [WP_CACHE_TAGS.movimento] } })
        return res.ok ? await res.json() : null
    } catch {
        // Arquivo que não existe não dá 404: o WordPress redireciona para a capa, que não é JSON.
        return null
    }
}

export async function listarEspeciais(): Promise<ItemDoIndice[]> {
    return lerIndice(await baixar('indice.json'))
}

/** A página especial desta ficha, se houver: é o que liga o cartão no topo dela. */
export async function especialDe(tipo: TipoDePagina, slug: string): Promise<ItemDoIndice | null> {
    return (await listarEspeciais()).find(i => i.tipo === tipo && i.slug === slug) ?? null
}

/** Especiais por assunto em que esta pessoa ou este dorama aparece: é o que liga a ficha a eles. */
export async function especiaisCom(campo: 'artistas' | 'doramas', slug: string): Promise<ItemDoIndice[]> {
    return (await listarEspeciais()).filter(i => i.tipo === 'tema' && Array.isArray(i[campo]) && i[campo]!.includes(slug))
}

export async function buscarPagina(tipo: TipoDePagina, slug: string): Promise<PaginaEmMovimento | null> {
    // O índice vale como lista de permitidos: nada de montar caminho com o que veio na URL.
    if (!(await especialDe(tipo, slug))) return null
    const pagina = lerPagina(await baixar(`${slug}/pagina.json`))
    return pagina?.tipo === tipo ? pagina : null
}
