import { describe, expect, it } from 'vitest'
import { escolherShows } from './ProximosShows'

const show = (id: number, brasil = false) => ({ id, grupoId: 1, inicio: `2027-01-0${id}`, fim: `2027-01-0${id}`, cidade: 'X', local: '', brasil, fonte: '' })

describe('escolherShows', () => {
    it('inclui o show do Brasil mesmo que seja o último, mantendo a ordem das datas', () => {
        const eventos = [show(1), show(2), show(3), show(4, true)]
        expect(escolherShows(eventos, 3).map(e => e.id)).toEqual([1, 2, 4])
    })
})
