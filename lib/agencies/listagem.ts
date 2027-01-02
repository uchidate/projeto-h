import { tituloDe } from '@/lib/utils'
import type { WPAgency } from '@/lib/wordpress/types'
import { BIG4_SLUGS } from './helpers'

export type TipoDeAgencia = 'all' | 'big4' | 'mid' | 'subsidiary'
export type OrdemDeAgencias = 'roster' | 'name' | 'founded'

type Param = string | string[] | undefined

const primeiro = (v: Param) => (Array.isArray(v) ? v[0] : v)

/** Lê ?search, ?type e ?sortBy da URL; valor desconhecido cai no padrão. */
export function lerFiltrosDeAgencias(raw: { search?: Param; type?: Param; sortBy?: Param }) {
    const search = primeiro(raw.search)?.trim() || undefined
    const t = primeiro(raw.type)
    const s = primeiro(raw.sortBy)
    const type: TipoDeAgencia = t === 'big4' || t === 'mid' || t === 'subsidiary' ? t : 'all'
    const sortBy: OrdemDeAgencias = s === 'name' || s === 'founded' ? s : 'roster'
    return { search, type, sortBy }
}

/** Há filtro na URL? Então a página sai do índice. */
export function temFiltroDeAgencias(raw: { search?: Param; type?: Param; sortBy?: Param }): boolean {
    return Boolean(primeiro(raw.search)?.trim() || primeiro(raw.type) || primeiro(raw.sortBy))
}

/** Agrupa por id da agência (campo `acf.agency`); quem não tem agência fica de fora. */
export function agruparPorAgencia<T extends { acf?: { agency?: number | null } | null }>(itens: T[]): Map<number, T[]> {
    const mapa = new Map<number, T[]>()
    itens.forEach(item => {
        const id = item.acf?.agency
        if (!id) return
        mapa.set(id, [...(mapa.get(id) ?? []), item])
    })
    return mapa
}

/** Filtra por tipo e ordena. Padrão (roster): Big 4 primeiro, depois quem tem mais artistas. */
export function filtrarEOrdenarAgencias(agencias: WPAgency[], type: TipoDeAgencia, sortBy: OrdemDeAgencias): WPAgency[] {
    const filtradas = agencias.filter(a => {
        if (type === 'big4') return BIG4_SLUGS.has(a.slug)
        if (type === 'subsidiary') return a.agency_type === 'subsidiary'
        if (type === 'mid') return !BIG4_SLUGS.has(a.slug) && a.agency_type !== 'subsidiary'
        return true
    })
    return [...filtradas].sort((a, b) => {
        if (sortBy === 'name') return tituloDe(a).localeCompare(tituloDe(b))
        if (sortBy === 'founded') return (a.acf?.founded_year ?? 9999) - (b.acf?.founded_year ?? 9999)
        const aBig4 = BIG4_SLUGS.has(a.slug) ? 1 : 0
        const bBig4 = BIG4_SLUGS.has(b.slug) ? 1 : 0
        if (bBig4 !== aBig4) return bBig4 - aBig4
        const aTotal = a.acf?.artists_count ?? 0
        const bTotal = b.acf?.artists_count ?? 0
        if (bTotal !== aTotal) return bTotal - aTotal
        return tituloDe(a).localeCompare(tituloDe(b))
    })
}
