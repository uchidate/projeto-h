import { getWPImage, stripHtml } from '@/lib/utils'
import { getArtists } from '@/lib/wordpress/artists'
import { getPosts } from '@/lib/wordpress/posts'
import { getProductionBySlug, getProductionsByArtist } from '@/lib/wordpress/productions'
import type { WPProduction } from '@/lib/wordpress/types'

export interface Dorama {
    slug: string
    titulo: string
    poster: string | null
    ano?: string
    canal?: string
    episodios?: number
    minutos?: number
    nota?: number
    onde: string[]
    cena?: string
    trailer?: string
    elenco: { slug: string; nome: string; foto: string | null; papel: string }[]
}

/** O que mais existe no site sobre a pessoa em destaque: outros doramas e matérias. */
export interface Vinculos {
    artista: string
    nome: string
    outros: { slug: string; titulo: string; poster: string | null; ano?: string }[]
    materias: { slug: string; titulo: string; foto: string | null }[]
}

const poster = (p: WPProduction) => getWPImage(p._embedded, p.featured_image_url, '')?.src ?? null
const idDoYouTube = (url?: string | null) => url?.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/)?.[1]

/** Tudo sai das fichas do site. O que não existir simplesmente não aparece. */
export async function buscarDoramas(slugs: string[]): Promise<Map<string, Dorama>> {
    const fichas = (await Promise.all(slugs.map(s => getProductionBySlug(s).catch(() => null)))).filter(p => !!p)
    const elencoDe = (p: WPProduction) => (p.production_cast ?? []).slice(0, 8)
    const pessoas = [...new Set(fichas.flatMap(p => elencoDe(p).map(c => c.slug)))]
    // Uma consulta só para o elenco de todos; o WordPress aceita até 100 por vez.
    const artistas = pessoas.length ? (await getArtists({ slug: pessoas.slice(0, 100).join(','), perPage: Math.min(100, pessoas.length) }).catch(() => ({ items: [] }))).items : []
    const porSlug = new Map(artistas.map(a => [a.slug, a]))
    return new Map(fichas.map(p => {
        const titulo = stripHtml(p.title.rendered)
        return [p.slug, {
            slug: p.slug,
            titulo,
            poster: poster(p),
            ano: p.acf?.year ? String(p.acf.year) : undefined,
            canal: p.acf?.network || undefined,
            episodios: Number(p.acf?.episodes) || undefined,
            minutos: Number(p.acf?.duration_minutes) || undefined,
            nota: Number(p.acf?.rating) || undefined,
            // "HBO Max Amazon Channel" é o mesmo catálogo vendido por dentro de outro: só confunde.
            onde: (Array.isArray(p.acf?.platforms) ? p.acf.platforms : []).filter((o: unknown): o is string => typeof o === 'string' && !/channel|with ads/i.test(o)).slice(0, 4),
            cena: p.acf?.backdrop_url || undefined,
            trailer: idDoYouTube(p.acf?.trailer_url),
            elenco: elencoDe(p).flatMap(c => {
                const a = porSlug.get(c.slug)
                if (!a) return []
                const nome = stripHtml(a.title.rendered)
                return [{ slug: c.slug, nome, foto: getWPImage(a._embedded, a.featured_image_url, nome)?.src ?? null, papel: c.role ?? '' }]
            }),
        }]
    }))
}

export async function buscarVinculos(artista: string, exceto: string): Promise<Vinculos | null> {
    const [pessoa, producoes, materias] = await Promise.all([
        getArtists({ slug: artista, perPage: 1 }).then(r => r.items[0]).catch(() => undefined),
        getProductionsByArtist(artista, 30).catch(() => []),
        getPosts({ mentionsType: 'artist', mentionsSlug: artista, perPage: 3, orderby: 'date', includeContent: false, revalidate: 600 }).then(r => r.items).catch(() => []),
    ])
    if (!pessoa) return null
    return {
        artista,
        nome: stripHtml(pessoa.title.rendered),
        outros: producoes.filter(p => p.slug !== exceto && poster(p))
            .sort((a, b) => Number(b.acf?.year ?? 0) - Number(a.acf?.year ?? 0)).slice(0, 10)
            .map(p => ({ slug: p.slug, titulo: stripHtml(p.title.rendered), poster: poster(p), ano: p.acf?.year ? String(p.acf.year) : undefined })),
        materias: materias.map(m => ({ slug: m.slug, titulo: stripHtml(m.title.rendered), foto: getWPImage(m._embedded, m.featured_image_url, '')?.src ?? null })),
    }
}
