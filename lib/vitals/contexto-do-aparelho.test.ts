import { describe, expect, it } from 'vitest'
import { contextoDoAparelho } from './contexto-do-aparelho'

describe('contextoDoAparelho', () => {
    it('sem a API devolve desconhecido', () => {
        expect(contextoDoAparelho({})).toEqual({ rede: 'desconhecido', aparelho: 'desconhecido' })
        expect(contextoDoAparelho(null)).toEqual({ rede: 'desconhecido', aparelho: 'desconhecido' })
    })
    it('usa a faixa de rede e a memória', () => {
        expect(contextoDoAparelho({ connection: { effectiveType: '3g' }, deviceMemory: 2 })).toEqual({ rede: '3g', aparelho: 'basico' })
        expect(contextoDoAparelho({ connection: { effectiveType: '4g' }, deviceMemory: 8 })).toEqual({ rede: '4g', aparelho: 'alto' })
    })
    it('economia de dados vence o tipo de rede', () => {
        expect(contextoDoAparelho({ connection: { effectiveType: '4g', saveData: true } }).rede).toBe('economia')
    })
    it('sem memória, usa os núcleos', () => {
        expect(contextoDoAparelho({ hardwareConcurrency: 4 }).aparelho).toBe('basico')
        expect(contextoDoAparelho({ hardwareConcurrency: 8 }).aparelho).toBe('alto')
    })
    it('ignora tipo de rede fora da lista', () => {
        expect(contextoDoAparelho({ connection: { effectiveType: 'xyz' } }).rede).toBe('desconhecido')
    })
})
