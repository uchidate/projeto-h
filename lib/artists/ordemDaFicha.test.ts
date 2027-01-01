import { describe, expect, it } from 'vitest'
import { ordemDaFicha, type TipoDePerfil } from './ordemDaFicha'

const base: TipoDePerfil = { linhaUnica: false, abreNaTela: false, abreEmMusica: false, ator: false }

describe('ordemDaFicha', () => {
    it('linha única troca música, obras e carreira por uma seção só', () => {
        const o = ordemDaFicha({ ...base, linhaUnica: true })
        expect(o[0]).toBe('linhaUnica')
        expect(o).not.toContain('musica')
        expect(o).not.toContain('obras')
    })

    it('ator com "na tela" abre pelas obras e deixa a música para o fim', () => {
        const o = ordemDaFicha({ ...base, abreNaTela: true, ator: true })
        expect(o[0]).toBe('obras')
        expect(o.at(-1)).toBe('musica')
    })

    it('cantor com carreira solo abre pela música', () => {
        expect(ordemDaFicha({ ...base, abreEmMusica: true })[0]).toBe('musica')
    })

    it('sem seção especial, o papel principal decide entre obras ou música primeiro', () => {
        expect(ordemDaFicha({ ...base, ator: true }).slice(0, 2)).toEqual(['obras', 'premios'])
        expect(ordemDaFicha({ ...base }).slice(0, 2)).toEqual(['musica', 'obras'])
    })

    it('linha única tem precedência sobre os outros tipos', () => {
        expect(ordemDaFicha({ linhaUnica: true, abreNaTela: true, abreEmMusica: true, ator: true })[0]).toBe('linhaUnica')
    })

    it('cada layout lista cada seção uma vez só', () => {
        for (const tipo of [base, { ...base, ator: true }, { ...base, linhaUnica: true }, { ...base, abreNaTela: true }, { ...base, abreEmMusica: true }]) {
            const o = ordemDaFicha(tipo)
            expect(new Set(o).size).toBe(o.length)
        }
    })
})
