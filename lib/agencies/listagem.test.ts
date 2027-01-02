import { describe, expect, it } from 'vitest'
import { agruparPorAgencia, filtrarEOrdenarAgencias, lerFiltrosDeAgencias, temFiltroDeAgencias } from './listagem'
import type { WPAgency } from '@/lib/wordpress/types'

const ag = (slug: string, extra: Record<string, unknown> = {}) =>
    ({ slug, title: { rendered: slug }, acf: {}, ...extra }) as unknown as WPAgency

describe('lerFiltrosDeAgencias', () => {
    it('aceita valores conhecidos e cai no padrão nos outros', () => {
        expect(lerFiltrosDeAgencias({ search: ' hybe ', type: 'big4', sortBy: 'name' })).toEqual({ search: 'hybe', type: 'big4', sortBy: 'name' })
        expect(lerFiltrosDeAgencias({ type: 'xyz', sortBy: 'abc', search: '  ' })).toEqual({ search: undefined, type: 'all', sortBy: 'roster' })
    })
    it('usa o primeiro valor quando vem lista', () => {
        expect(lerFiltrosDeAgencias({ type: ['mid', 'big4'] }).type).toBe('mid')
    })
})

describe('temFiltroDeAgencias', () => {
    it('só conta quando há busca, tipo ou ordem', () => {
        expect(temFiltroDeAgencias({})).toBe(false)
        expect(temFiltroDeAgencias({ search: '   ' })).toBe(false)
        expect(temFiltroDeAgencias({ sortBy: 'name' })).toBe(true)
    })
})

describe('agruparPorAgencia', () => {
    it('agrupa por acf.agency e ignora quem não tem', () => {
        const m = agruparPorAgencia([{ acf: { agency: 1 } }, { acf: { agency: 1 } }, { acf: { agency: 2 } }, { acf: {} }, { acf: null }])
        expect(m.get(1)).toHaveLength(2)
        expect(m.get(2)).toHaveLength(1)
        expect(m.size).toBe(2)
    })
})

describe('filtrarEOrdenarAgencias', () => {
    const lista = [
        ag('zeta', { acf: { artists_count: 50, founded_year: 2010 } }),
        ag('hybe', { acf: { artists_count: 10, founded_year: 2005 } }),
        ag('selo', { agency_type: 'subsidiary', acf: { artists_count: 3, founded_year: 2001 } }),
        ag('alfa', { acf: { artists_count: 50 } }),
    ]
    it('roster: Big 4 primeiro, depois mais artistas, depois nome', () => {
        expect(filtrarEOrdenarAgencias(lista, 'all', 'roster').map(a => a.slug)).toEqual(['hybe', 'alfa', 'zeta', 'selo'])
    })
    it('founded: mais antigas primeiro, sem ano por último', () => {
        expect(filtrarEOrdenarAgencias(lista, 'all', 'founded').map(a => a.slug)).toEqual(['selo', 'hybe', 'zeta', 'alfa'])
    })
    it('filtra por tipo', () => {
        expect(filtrarEOrdenarAgencias(lista, 'big4', 'name').map(a => a.slug)).toEqual(['hybe'])
        expect(filtrarEOrdenarAgencias(lista, 'subsidiary', 'name').map(a => a.slug)).toEqual(['selo'])
        expect(filtrarEOrdenarAgencias(lista, 'mid', 'name').map(a => a.slug)).toEqual(['alfa', 'zeta'])
    })
})
