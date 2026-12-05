import type { WPProduction } from '@/lib/wordpress/types'
import { getWPImage, stripHtml } from '@/lib/utils'

/** Obra já reduzida ao que a seção "na tela" desenha: o resto da produção não vai para o navegador. */
export type ObraNaTela = {
    slug: string
    titulo: string
    ano: number
    nota: number
    tipo: 'drama' | 'movie' | 'special' | 'variety'
    episodios: number
    emissora: string
    capa: string
    cena: string
    trailer: string
    plataformas: string[]
}

export const NOTA_DE_DESTAQUE = 8
/** Abaixo disso não há carreira a desenhar: a ficha segue com a lista simples. */
const MIN_OBRAS = 4

function anoDaObra(p: WPProduction): number {
    const ano = p.acf?.year ?? parseInt((p.acf?.release_date ?? p.date ?? '').slice(0, 4))
    return ano > 1900 ? ano : 0
}

const soHttp = (v: unknown) => (typeof v === 'string' && /^https?:\/\//.test(v) ? v : '')

export function obrasNaTela(productions: WPProduction[]): ObraNaTela[] {
    return productions
        .map(p => ({
            slug: p.slug,
            titulo: stripHtml(p.title?.rendered ?? ''),
            ano: anoDaObra(p),
            nota: Number(p.acf?.rating) || 0,
            tipo: p.acf?.type ?? 'drama',
            episodios: Number(p.acf?.episodes) || 0,
            emissora: p.acf?.network ?? '',
            capa: getWPImage(p._embedded, p.featured_image_url)?.src ?? '',
            cena: soHttp(p.acf?.backdrop_url),
            trailer: soHttp(p.acf?.trailer_url),
            // "Netflix Standard with Ads" é o mesmo serviço, só outro plano.
            plataformas: (Array.isArray(p.acf?.platforms) ? p.acf.platforms : []).filter(n => !/with ads/i.test(n)),
        }))
        .sort((a, b) => b.ano - a.ano || b.nota - a.nota)
}

export function temCarreiraNaTela(obras: ObraNaTela[]): boolean {
    return obras.length >= MIN_OBRAS && new Set(obras.map(o => o.ano).filter(Boolean)).size >= 2
}
