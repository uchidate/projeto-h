import type { WPPost } from '@/lib/wordpress/types'
import type { StoreProduct } from '@/lib/wordpress/store'

type Relacionadas = WPPost['related_entities']

export interface EntidadeCitada { name: string; href: string; image: string | null; tipo: 'grupo' | 'artista' | 'producao' }

/**
 * Quando o artigo tem um único protagonista claro (grupo ou, na ausência de grupo, artista solo)
 * com cor oficial cadastrada, ela substitui a cor genérica da categoria. Grupo tem prioridade.
 */
export function corDoProtagonista(rel: Relacionadas): string | null {
    if (rel?.groups?.length === 1) return rel.groups[0].color ?? null
    if ((rel?.groups?.length ?? 0) === 0 && rel?.artists?.length === 1) return rel.artists[0].color ?? null
    return null
}

/** Quem o texto cita, com foto: grupos primeiro, depois artistas e produções (até 7). */
export function entidadesCitadas(rel: Relacionadas): EntidadeCitada[] {
    return [
        ...(rel?.groups ?? []).filter(g => g.image).map(g => ({ name: g.name, href: `/groups/${g.slug}`, image: g.image, tipo: 'grupo' as const })),
        ...(rel?.artists ?? []).filter(x => x.image).map(x => ({ name: x.name, href: `/artists/${x.slug}`, image: x.image, tipo: 'artista' as const })),
        ...(rel?.productions ?? []).filter(x => x.image).map(x => ({ name: x.title, href: `/productions/${x.slug}`, image: x.image, tipo: 'producao' as const })),
    ].slice(0, 7)
}

/**
 * Protagonista do artigo: o primeiro citado, só quando o texto trata de UMA pessoa ou grupo
 * (até 2 entidades). Com muita gente no texto, ninguém é o protagonista.
 */
export function perfilPrincipalDe(citados: EntidadeCitada[]): EntidadeCitada | null {
    return citados.length > 0 && citados.length <= 2 ? citados[0] : null
}

/** Guia de produto: o texto é a vitrine, então a vitrine do fim não repete o que ele já mostrou. */
export function produtosParaAVitrine(guiaDeProduto: boolean, daPagina: StoreProduct[], noTexto: StoreProduct[]): StoreProduct[] {
    if (!guiaDeProduto) return daPagina
    const ids = new Set(noTexto.map(p => p.id))
    return daPagina.filter(p => !ids.has(p.id))
}
