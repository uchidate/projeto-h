// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { categoriaPreferida, lerInteresses, registrarInteresse } from './interesses'

describe('interesses da loja (só no navegador)', () => {
    beforeEach(() => localStorage.clear())

    it('guarda os recentes do mais novo para o mais velho, sem repetir', () => {
        registrarInteresse({ id: 1, categoria: 'kbeauty' })
        registrarInteresse({ id: 2, categoria: 'kbeauty' })
        registrarInteresse({ id: 1, categoria: 'kbeauty' })
        expect(lerInteresses().recentes).toEqual([1, 2])
    })
    it('limita os recentes a 12', () => {
        for (let i = 1; i <= 20; i++) registrarInteresse({ id: i })
        expect(lerInteresses().recentes).toHaveLength(12)
        expect(lerInteresses().recentes[0]).toBe(20)
    })
    it('categoria preferida só aparece depois de 2 cliques', () => {
        registrarInteresse({ id: 1, categoria: 'photocard' })
        expect(categoriaPreferida(lerInteresses())).toBeNull()
        registrarInteresse({ id: 2, categoria: 'photocard' })
        registrarInteresse({ id: 3, categoria: 'kbeauty' })
        expect(categoriaPreferida(lerInteresses())).toBe('photocard')
    })
    it('dado corrompido no armazenamento é ignorado', () => {
        localStorage.setItem('hh:loja:interesses:v1', '{quebrado')
        expect(lerInteresses()).toEqual({ recentes: [], categorias: {} })
        localStorage.setItem('hh:loja:interesses:v1', JSON.stringify({ recentes: ['x', 5], categorias: { 'Inválida!': 3, ok: 2 } }))
        expect(lerInteresses()).toEqual({ recentes: [5], categorias: { ok: 2 } })
    })
})
