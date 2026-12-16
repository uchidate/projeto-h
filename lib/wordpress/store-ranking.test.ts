import { describe, expect, it } from 'vitest'
import { candidatosDescoberta, ordenarCategorias, ordenarPrateleira, produtoCabeNaPagina } from './store-ranking'
import type { StoreProduct } from './store'

const produto = (id: number): StoreProduct => ({
    id, title: { rendered: `P${id}` }, date_gmt: '2026-10-01T00:00:00',
    acf: {
        price: 'R$ 10,00', original_price: null, image_url: 'https://x/y.jpg', affiliate_url: 'https://x/a', store: 'mercadolivre',
        category: null, badge: null, rating: null, sold_count: null, featured: false, is_hidden: false, position: 50,
        related_group: null, related_artist: null, price_history: null,
    },
})

describe('ordenarCategorias', () => {
    // IDs inexistentes no ranking: todos no neutro, então decide a quantidade e depois o nome.
    it('sem dado de cliques, mais produtos primeiro e depois ordem alfabética', () => {
        const ordem = ordenarCategorias({
            photocard: [produto(900001), produto(900002), produto(900003)],
            kbeauty: [produto(900004)],
            acessorios: [produto(900005)],
        })
        expect(ordem).toEqual(['photocard', 'acessorios', 'kbeauty'])
    })
})

describe('ordenarPrateleira', () => {
    const com = (id: number, extra: Partial<StoreProduct['acf']> = {}) => ({ ...produto(id), acf: { ...produto(id).acf, ...extra } })

    it('aderência ao conteúdo vem antes de destaque, desconto e comissão', () => {
        const aderente = com(900011)
        const destaqueCaro = com(900012, { featured: true, commission_rate: '30', original_price: 'R$ 20,00' })
        const ordem = ordenarPrateleira([destaqueCaro, aderente], 'x', new Map([[900011, 6], [900012, 0]]))
        expect(ordem.map(p => p.id)).toEqual([900011, 900012])
    })

    it('entre igualmente aderentes e sem dado de cliques, maior comissão sobe', () => {
        const baixa = com(900021, { commission_rate: '3', position: 1 })
        const alta = com(900022, { commission_rate: '14', position: 9 })
        const semDado = com(900023, { position: 2 })
        expect(ordenarPrateleira([semDado, baixa, alta], 'x').map(p => p.id)).toEqual([900022, 900021, 900023])
    })
})

describe('candidatosDescoberta', () => {
    const com = (id: number, extra: Partial<StoreProduct['acf']> = {}) => ({ ...produto(id), acf: { ...produto(id).acf, ...extra } })
    // IDs 9xxxxx não existem no ranking: todos "sem leitura".
    const catalogo = [
        ...Array.from({ length: 10 }, (_, i) => com(910000 + i, { category: 'kbeauty' })),
        ...Array.from({ length: 4 }, (_, i) => com(920000 + i, { category: 'photocard' })),
        com(930001, { category: 'kbeauty', is_hidden: true }),
        com(930002, { category: 'kbeauty', price: null }),
        com(930003, { category: 'kbeauty', affiliate_url: null }),
        com(930004, { category: 'kbeauty', image_url: null }),
    ]
    const prateleira = [catalogo[0], catalogo[1]]

    it('só escolhe produto elegível, fora da prateleira, marcado como descoberta', () => {
        const r = candidatosDescoberta(prateleira, catalogo, 'artigo:x')
        expect(r).toHaveLength(6)
        for (const p of r) {
            expect(p.descoberta).toBe(true)
            expect(prateleira.map(x => x.id)).not.toContain(p.id)
            expect(p.id).toBeLessThan(930000)
        }
    })

    it('prefere a categoria da prateleira e completa com as demais quando falta', () => {
        expect(candidatosDescoberta(prateleira, catalogo, 'a').every(p => p.acf.category === 'kbeauty')).toBe(true)
        const so = candidatosDescoberta([com(940001, { category: 'photocard' })], catalogo, 'a', 6)
        expect(so.some(p => p.acf.category === 'photocard')).toBe(true)
        expect(so).toHaveLength(6)
    })

    it('é estável por contexto e muda de um contexto para outro', () => {
        const a1 = candidatosDescoberta(prateleira, catalogo, 'artigo:a').map(p => p.id)
        const a2 = candidatosDescoberta(prateleira, catalogo, 'artigo:a').map(p => p.id)
        const b = candidatosDescoberta(prateleira, catalogo, 'artigo:b').map(p => p.id)
        expect(a1).toEqual(a2)
        expect(a1).not.toEqual(b)
    })
})

describe('produto de outro artista ou grupo fora da página', () => {
    const com = (id: number, extra: Partial<StoreProduct['acf']> = {}) => ({ ...produto(id), acf: { ...produto(id).acf, ...extra } })

    it('produto sem dono cabe em qualquer página; com dono, só na do próprio dono', () => {
        const dono = { artistas: [7], grupos: [1] }
        expect(produtoCabeNaPagina(com(950001), dono)).toBe(true)
        expect(produtoCabeNaPagina(com(950002, { related_group: 1 }), dono)).toBe(true)
        expect(produtoCabeNaPagina(com(950003, { related_artist: 7 }), dono)).toBe(true)
        expect(produtoCabeNaPagina(com(950004, { related_group: 2 }), dono)).toBe(false)
        expect(produtoCabeNaPagina(com(950005, { related_artist: 8 }), dono)).toBe(false)
    })

    it('descoberta não traz produto de outro grupo para a ficha', () => {
        const catalogo = [
            ...Array.from({ length: 6 }, (_, i) => com(960000 + i, { category: 'photocard', related_group: 2 })),
            ...Array.from({ length: 3 }, (_, i) => com(961000 + i, { category: 'photocard', related_group: 1 })),
            com(962000, { category: 'photocard' }),
        ]
        const r = candidatosDescoberta([], catalogo, 'grupo:x', 6, { grupos: [1] })
        expect(r.map(p => p.id).sort()).toEqual([961000, 961001, 961002, 962000])
        // Sem `dono` o comportamento antigo segue valendo.
        expect(candidatosDescoberta([], catalogo, 'grupo:x', 6)).toHaveLength(6)
    })
})
