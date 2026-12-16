import { describe, expect, it } from 'vitest'
import { repartirSemRepetir } from './store-pagina'

const ps = (...ids: number[]) => ids.map(id => ({ id }))

describe('repartirSemRepetir', () => {
    it('entrega a cada bloco os próximos itens, sem repetir entre blocos', () => {
        const [a, b, c] = repartirSemRepetir(ps(1, 2, 3, 4, 5, 6), [2, 3, Infinity])
        expect(a.map(p => p.id)).toEqual([1, 2])
        expect(b.map(p => p.id)).toEqual([3, 4, 5])
        expect(c.map(p => p.id)).toEqual([6])
    })

    it('pool curto deixa os últimos blocos menores ou vazios, nunca repete', () => {
        const [a, b, c] = repartirSemRepetir(ps(1, 2, 3, 4), [3, 3, 1])
        expect(a.map(p => p.id)).toEqual([1, 2, 3])
        expect(b.map(p => p.id)).toEqual([4])
        expect(c).toEqual([])
    })

    it('ignora id repetido dentro do próprio pool', () => {
        const [a, b] = repartirSemRepetir(ps(1, 1, 2, 2), [2, 2])
        expect(a.map(p => p.id)).toEqual([1, 2])
        expect(b).toEqual([])
    })
})
