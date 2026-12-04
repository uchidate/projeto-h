import { beforeEach, describe, expect, it, vi } from 'vitest'

const wpFetchWithTotal = vi.fn()
vi.mock('./client', () => ({ wpFetchWithTotal: (...a: unknown[]) => wpFetchWithTotal(...a) }))
vi.mock('./ranking-remoto', () => ({ garantirRankingRemoto: async () => {} }))

import { getStoreProducts, getStoreProductsByGroupId, getStoreProductsDaLoja } from './store'

const produto = (id: number, store: string, price = 'R$ 10,00') => ({
    id, title: { rendered: 'x' }, date_gmt: '2026-12-01T00:00:00',
    acf: { price, original_price: 'R$ 20,00', store, related_group: 7, is_hidden: false, price_history: null },
})

describe('vitrines fora da loja', () => {
    beforeEach(() => wpFetchWithTotal.mockResolvedValue({
        items: [produto(1, 'shopee'), produto(2, 'mercadolivre'), produto(3, 'shopee', 'A partir de R$ 39,00')], totalPages: 1,
    }))

    it('só trazem Shopee; a loja traz todas as lojas', async () => {
        expect((await getStoreProducts()).map(p => p.id)).toEqual([1, 3])
        expect((await getStoreProductsByGroupId(7)).map(p => p.id)).toEqual([1, 3])
        expect((await getStoreProductsDaLoja()).map(p => p.id)).toEqual([1, 2, 3])
    })

    it('preço "a partir de" não anuncia desconto', async () => {
        expect((await getStoreProducts())[1].acf.original_price).toBeNull()
    })
})
