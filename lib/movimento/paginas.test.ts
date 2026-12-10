import { describe, expect, it } from 'vitest'
import { ordemDeCarga, paginaEmMovimento, slugsEmMovimento, usaRecorte } from './paginas'

describe('páginas em movimento', () => {
    it('só existe para quem está no registro', () => {
        expect(paginaEmMovimento('kim-ji-won')?.nome).toBe('Kim Ji-won')
        expect(paginaEmMovimento('outra-pessoa')).toBeNull()
        expect(paginaEmMovimento('toString')).toBeNull()
    })

    it.each(slugsEmMovimento())('%s: dados dos quadros e tempos coerentes', slug => {
        const p = paginaEmMovimento(slug)!
        expect(p.quadros.centros).toHaveLength(p.quadros.total)
        expect(p.credito.licenca).toMatch(/^CC BY/)
        for (const trecho of [...p.legendas, ...p.palcos]) {
            expect(trecho.de).toBeLessThan(trecho.ate)
            expect(trecho.ate).toBeLessThanOrEqual(1)
        }
    })

    it('baixa recorte só na abertura e nos palcos', () => {
        const palcos = [{ de: 0.5, ate: 0.6, cores: ['#000', '#fff'] as [string, string], palavra: 'X' }]
        expect(usaRecorte(0, palcos)).toBe(true)
        expect(usaRecorte(0.3, palcos)).toBe(false)
        expect(usaRecorte(0.55, palcos)).toBe(true)
    })

    it('no celular baixa metade dos quadros; em tela larga, todos, sem repetir', () => {
        const celular = ordemDeCarga(101, false)
        const largo = ordemDeCarga(101, true)
        expect(celular.inicial.length + celular.resto.length).toBe(51)
        expect(new Set([...largo.inicial, ...largo.resto]).size).toBe(101)
        expect(largo.inicial.length + largo.resto.length).toBe(101)
    })
})
