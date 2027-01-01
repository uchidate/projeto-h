import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { aplicarPrecoVencido, formatCategory, getStoreProducts, getStoreProductsDaLoja, leituraDePreco, type StoreProduct } from './store'

describe('formatCategory', () => {
    it('retorna o label conhecido pra uma categoria mapeada', () => {
        expect(formatCategory('kpop_album')).toBe('Álbuns K-Pop')
        expect(formatCategory('lightstick')).toBe('Lightsticks')
    })

    it('pra categoria desconhecida, troca underscore por espaço', () => {
        expect(formatCategory('categoria_nova_desconhecida')).toBe('categoria nova desconhecida')
    })

    it('categoria desconhecida sem underscore fica como está', () => {
        expect(formatCategory('novacategoria')).toBe('novacategoria')
    })
})

describe('getStoreProducts', () => {
    let fetchMock: ReturnType<typeof vi.fn>

    beforeEach(() => {
        fetchMock = vi.fn()
        vi.stubGlobal('fetch', fetchMock)
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it('retorna os produtos quando a API responde um array', async () => {
        const products = [{ id: 1, title: { rendered: 'Album' }, acf: {} }]
        fetchMock.mockResolvedValue({
            ok: true,
            json: async () => products,
            headers: new Headers({ 'X-WP-Total': '1', 'X-WP-TotalPages': '1' }),
        })
        expect(await getStoreProductsDaLoja()).toEqual(products)
    })

    it('retorna array vazio quando a API não responde um array (defesa contra resposta malformada do WP)', async () => {
        fetchMock.mockResolvedValue({
            ok: true,
            json: async () => ({ error: 'algo deu errado' }),
            headers: new Headers({ 'X-WP-Total': '0', 'X-WP-TotalPages': '0' }),
        })
        expect(await getStoreProducts()).toEqual([])
    })

    it('retorna array vazio quando a API responde erro HTTP', async () => {
        fetchMock.mockResolvedValue({ ok: false, status: 500, statusText: 'Error' })
        expect(await getStoreProducts()).toEqual([])
    })
})

describe('getFeaturedStoreProducts', () => {
    const prod = (id: number, categoria: string, extra: Partial<import('./store').StoreProduct['acf']> = {}) => ({
        id, title: { rendered: `p${id}` }, date_gmt: '2026-01-01T00:00:00',
        acf: { price: 'R$ 10,00', original_price: null, image_url: 'x', affiliate_url: 'https://x', store: 'shopee', category: categoria, badge: null, rating: null, sold_count: null, featured: false, is_hidden: false, position: id, related_group: null, related_artist: null, price_history: null, ...extra },
    })
    beforeEach(() => { vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, headers: new Headers({ 'x-wp-totalpages': '1', 'x-wp-total': '6' }), json: async () => [
        prod(1, 'alimenta'), prod(2, 'alimenta'), prod(3, 'alimenta'),
        prod(4, 'photocard'), prod(5, 'lightstick'), prod(6, 'kpop_album'),
        prod(7, 'photocard', { price: null, featured: true }),
    ] })) })
    afterEach(() => { vi.unstubAllGlobals() })

    it('nunca devolve produto sem preço', async () => {
        const { getFeaturedStoreProducts } = await import('./store')
        const ids = (await getFeaturedStoreProducts(10)).map(p => p.id)
        expect(ids).not.toContain(7)
    })

    it('filtra pelo tipo da página', async () => {
        const { getFeaturedStoreProducts } = await import('./store')
        expect((await getFeaturedStoreProducts(10, 'kpop')).map(p => p.acf.category)).toEqual(['photocard', 'lightstick', 'kpop_album'])
        expect((await getFeaturedStoreProducts(10, 'drama')).map(p => p.acf.category)).toEqual(['alimenta', 'alimenta', 'alimenta'])
    })

    it('drama inclui a comida nova (snacks) e o merch de dorama (kdrama), não só o valor antigo alimenta', async () => {
        // Até 2026-11-17 a reserva das fichas de ator ignorava os 41 produtos em 'snacks' e os 5 em 'kdrama'.
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, headers: new Headers({ 'x-wp-totalpages': '1', 'x-wp-total': '4' }), json: async () => [
            prod(11, 'snacks'), prod(12, 'kdrama'), prod(13, 'photocard'), prod(14, 'snacks'),
        ] }))
        const { getFeaturedStoreProducts } = await import('./store')
        expect((await getFeaturedStoreProducts(10, 'drama')).map(p => p.id)).toEqual([11, 12, 14])
    })
})

describe('leituraDePreco', () => {
    const DIA = 24 * 60 * 60 * 1000
    const agora = new Date('2026-12-18T12:00:00Z').getTime()
    const historico = (precos: number[]) => precos.map((v, i) => ({ date: new Date(agora - (precos.length - 1 - i) * DIA).toISOString().slice(0, 10), price: `R$ ${v.toFixed(2).replace('.', ',')}` }))
    it('mostra quanto está abaixo da média dos 30 dias', () => {
        const h = historico([50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 44])
        const r = leituraDePreco('R$ 44,00', h, agora)
        expect(r.abaixoDaMedia?.reais).toBe(6)
        expect(r.menorHaDias).toBe(29)
    })
    it('preço acima da média ou igual não ganha selo', () => {
        const h = historico(Array(30).fill(30).concat([40]))
        const r = leituraDePreco('R$ 40,00', h, agora)
        expect(r.abaixoDaMedia).toBeNull()
        expect(r.menorHaDias).toBeNull()
    })
    it('variação de centavos não vira "abaixo da média"', () => {
        const h = historico([30, 30.5, 30, 30.5, 30, 30.5, 30, 30.5, 30, 30.5, 30, 30.5, 30, 29.9])
        expect(leituraDePreco('R$ 29,90', h, agora).abaixoDaMedia).toBeNull()
    })
    it('histórico curto (menos de 7 dias) não diz nada', () => {
        expect(leituraDePreco('R$ 10,00', historico([20, 20, 10]), agora)).toEqual({ abaixoDaMedia: null, menorHaDias: null })
    })
    it('sem preço mais baixo no histórico, conta quantos dias ele cobre', () => {
        const h = historico(Array(45).fill(60).concat([50]))
        expect(leituraDePreco('R$ 50,00', h, agora).menorHaDias).toBe(45)
    })
})

describe('aplicarPrecoVencido', () => {
    const agora = Date.parse('2027-01-01T12:00:00Z')
    const produto = (store: string, ultimaData: string | null): StoreProduct => ({
        id: 1,
        date_gmt: '2026-10-01T00:00:00',
        title: { rendered: 'Produto' },
        acf: {
            price: 'R$ 24,90', original_price: 'R$ 30,00', image_url: null, affiliate_url: 'https://x', store,
            category: null, badge: null, rating: null, sold_count: null, featured: null, is_hidden: null,
            position: null, related_group: null, related_artist: null,
            price_history: ultimaData ? [{ date: ultimaData, price: 'R$ 24,90' }] : null,
        },
    })

    it('tira o preço do Mercado Livre parado há mais de 7 dias e mantém o link', () => {
        const r = aplicarPrecoVencido(produto('mercadolivre', '2026-11-23'), agora)
        expect(r.acf.price).toBeNull()
        expect(r.acf.original_price).toBeNull()
        expect(r.acf.affiliate_url).toBe('https://x')
        expect(r.preco_vencido).toBe(true)
    })

    it('mantém o preço atualizado dentro de 7 dias', () => {
        const r = aplicarPrecoVencido(produto('shopee', '2026-12-28'), agora)
        expect(r.acf.price).toBe('R$ 24,90')
        expect(r.preco_vencido).toBeUndefined()
    })

    it('não mexe em loja sem atualização automática nem em produto sem histórico', () => {
        expect(aplicarPrecoVencido(produto('amazon', '2026-01-01'), agora).acf.price).toBe('R$ 24,90')
        expect(aplicarPrecoVencido(produto('mercadolivre', null), agora).acf.price).toBe('R$ 24,90')
    })
})
