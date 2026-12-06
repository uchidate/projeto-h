import { describe, it, expect } from 'vitest'
import { escolherSugestoes, type Conexao } from './sugestoes'
import type { Vizinhanca } from './listaContexto'

const c = (n: number): Conexao => ({ slug: `c${n}`, nome: `Conexão ${n}`, foto: null, texto: 'Do grupo X' })
const item = (n: number) => ({ slug: `l${n}`, nome: `Lista ${n}`, foto: null, papel: null })
const viz = (extra: Partial<Vizinhanca> = {}): Vizinhanca => ({ posicao: 2, total: 9, href: '/artists', rotulo: 'Em alta', anterior: item(1), proximo: item(3), ...extra })
const base = { atual: 'eu', vistos: new Set<string>(), textoProximo: (l: string) => `Próximo em ${l}`, textoAnterior: (l: string) => `Anterior em ${l}` }

describe('escolherSugestoes', () => {
    it('duas conexões, o próximo da lista, mais conexões e o anterior, nessa ordem', () => {
        const r = escolherSugestoes({ ...base, conexoes: [c(1), c(2), c(3)], vizinhos: viz(), max: 6 })
        expect(r.map(s => s.slug)).toEqual(['c1', 'c2', 'l3', 'c3', 'l1'])
        expect(r[2]).toMatchObject({ motivo: 'lista', texto: 'Próximo em Em alta' })
    })

    it('sem lista de origem (veio do Google) sugere só conexões', () => {
        const r = escolherSugestoes({ ...base, conexoes: [c(1), c(2)], vizinhos: null })
        expect(r.map(s => s.motivo)).toEqual(['conexao', 'conexao'])
    })

    it('quem já foi visto vai para o fim, e a própria ficha nunca entra', () => {
        const r = escolherSugestoes({ ...base, atual: 'c3', vistos: new Set(['c1']), conexoes: [c(1), c(2), c(3)], vizinhos: null })
        expect(r.map(s => s.slug)).toEqual(['c2', 'c1'])
    })

    it('sem conexões nem lista não sugere nada, e respeita o máximo', () => {
        expect(escolherSugestoes({ ...base, conexoes: [], vizinhos: null })).toEqual([])
        expect(escolherSugestoes({ ...base, conexoes: [c(1), c(2), c(3), c(4), c(5)], vizinhos: viz(), max: 3 })).toHaveLength(3)
    })

    it('o mesmo artista na conexão e na lista aparece uma vez, com o motivo da conexão', () => {
        const r = escolherSugestoes({ ...base, conexoes: [{ ...c(1), slug: 'l3' }], vizinhos: viz() })
        expect(r.filter(s => s.slug === 'l3')).toHaveLength(1)
        expect(r.find(s => s.slug === 'l3')?.motivo).toBe('conexao')
    })
})
