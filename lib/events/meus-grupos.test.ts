import { describe, expect, it } from 'vitest'
import { CHAVE_GRUPOS_VISTOS, comVisita, lerGruposVistos, ordenarPorVisita, registrarVisita } from './meus-grupos'

const falso = (inicial?: string) => {
    const dados = new Map<string, string>(inicial ? [[CHAVE_GRUPOS_VISTOS, inicial]] : [])
    return { getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => void dados.set(k, v) }
}

describe('grupos vistos', () => {
    it('o mais recente vem primeiro, sem repetir', () => {
        expect(comVisita([3, 2, 1], 2)).toEqual([2, 3, 1])
        expect(comVisita([], 5)).toEqual([5])
    })
    it('guarda no máximo 12', () => {
        const lista = Array.from({ length: 12 }, (_, i) => i + 1)
        expect(comVisita(lista, 99)).toHaveLength(12)
        expect(comVisita(lista, 99)[0]).toBe(99)
    })
    it('lê lixo e armazenamento ausente como lista vazia', () => {
        expect(lerGruposVistos(null)).toEqual([])
        expect(lerGruposVistos(falso('não é json'))).toEqual([])
        expect(lerGruposVistos(falso('{"a":1}'))).toEqual([])
        expect(lerGruposVistos(falso('[1,"x",-3,2.5,4]'))).toEqual([1, 4])
    })
    it('registrar guarda e ignora id inválido ou cota cheia', () => {
        const a = falso()
        registrarVisita(a, 7); registrarVisita(a, 9); registrarVisita(a, 7)
        expect(lerGruposVistos(a)).toEqual([7, 9])
        registrarVisita(a, 0)
        expect(lerGruposVistos(a)).toEqual([7, 9])
        expect(() => registrarVisita({ getItem: () => null, setItem: () => { throw new Error('cota') } }, 1)).not.toThrow()
    })
    it('ordena quem foi visitado primeiro e mantém a ordem dos demais', () => {
        const g = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]
        expect(ordenarPorVisita(g, [3, 1]).map(x => x.id)).toEqual([3, 1, 2, 4])
        expect(ordenarPorVisita(g, []).map(x => x.id)).toEqual([1, 2, 3, 4])
    })
})
