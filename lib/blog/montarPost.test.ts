import { describe, expect, it } from 'vitest'
import { corDoProtagonista, entidadesCitadas, perfilPrincipalDe, produtosParaAVitrine } from './montarPost'
import type { StoreProduct } from '@/lib/wordpress/store'

const rel = (r: unknown) => r as Parameters<typeof corDoProtagonista>[0]
const prod = (id: number) => ({ id }) as unknown as StoreProduct

describe('corDoProtagonista', () => {
    it('usa a cor do único grupo', () => {
        expect(corDoProtagonista(rel({ groups: [{ color: '#f00' }], artists: [{ color: '#0f0' }] }))).toBe('#f00')
    })
    it('sem grupo, usa a do único artista', () => {
        expect(corDoProtagonista(rel({ groups: [], artists: [{ color: '#0f0' }] }))).toBe('#0f0')
    })
    it('com vários, não há protagonista', () => {
        expect(corDoProtagonista(rel({ groups: [{ color: '#f00' }, { color: '#00f' }], artists: [] }))).toBeNull()
        expect(corDoProtagonista(undefined)).toBeNull()
    })
})

describe('entidadesCitadas', () => {
    it('põe grupos antes de artistas, ignora sem foto e limita a 7', () => {
        const r = rel({
            groups: [{ name: 'G', slug: 'g', image: 'g.jpg' }, { name: 'Sem', slug: 's', image: null }],
            artists: Array.from({ length: 9 }, (_, i) => ({ name: `A${i}`, slug: `a${i}`, image: 'a.jpg' })),
            productions: [],
        })
        const out = entidadesCitadas(r)
        expect(out).toHaveLength(7)
        expect(out[0]).toMatchObject({ href: '/groups/g', tipo: 'grupo' })
        expect(out[1]).toMatchObject({ href: '/artists/a0', tipo: 'artista' })
    })
})

describe('perfilPrincipalDe', () => {
    const c = (n: number) => Array.from({ length: n }, (_, i) => ({ name: `${i}`, href: '/', image: 'x', tipo: 'grupo' as const }))
    it('vale para 1 ou 2 citados, não para 0 nem 3', () => {
        expect(perfilPrincipalDe(c(0))).toBeNull()
        expect(perfilPrincipalDe(c(2))).not.toBeNull()
        expect(perfilPrincipalDe(c(1))).not.toBeNull()
        expect(perfilPrincipalDe(c(3))).toBeNull()
    })
})

describe('produtosParaAVitrine', () => {
    it('fora de guia mantém tudo; em guia tira o que já está no texto', () => {
        expect(produtosParaAVitrine(false, [prod(1), prod(2)], [prod(1)])).toHaveLength(2)
        expect(produtosParaAVitrine(true, [prod(1), prod(2)], [prod(1)]).map(p => p.id)).toEqual([2])
    })
})
