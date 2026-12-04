import { describe, expect, it } from 'vitest'
import { marcarPrecoAntigo, type StoreProduct } from './store'

const AGORA = new Date('2026-12-03T12:00:00Z').getTime()
const produto = (store: string, ultima: string | null) => ({
    id: 1, title: { rendered: 'x' }, date_gmt: '2026-10-01T00:00:00',
    acf: {
        price: 'R$ 50,00', original_price: 'R$ 100,00', store,
        price_history: ultima ? [{ date: ultima, price: 'R$ 50,00' }] : null,
    },
}) as unknown as StoreProduct

describe('marcarPrecoAntigo', () => {
    it('mantém o preço, data a leitura e tira desconto e histórico', () => {
        const p = marcarPrecoAntigo(produto('mercadolivre', '2026-11-23'), AGORA)
        expect(p.acf.price).toBe('R$ 50,00')
        expect(p.precoVistoEm).toBe('23/11')
        expect(p.acf.original_price).toBeNull()
        expect(p.acf.price_history).toBeNull()
    })

    it('não marca preço lido há pouco', () => {
        expect(marcarPrecoAntigo(produto('shopee', '2026-12-01'), AGORA).precoVistoEm).toBeUndefined()
    })

    it('não mexe em cadastro sem histórico nem em loja sem leitura diária', () => {
        expect(marcarPrecoAntigo(produto('mercadolivre', null), AGORA).precoVistoEm).toBeUndefined()
        expect(marcarPrecoAntigo(produto('amazon', '2026-01-01'), AGORA).precoVistoEm).toBeUndefined()
    })
})
