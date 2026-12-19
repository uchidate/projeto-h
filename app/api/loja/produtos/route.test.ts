import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

const getStoreProductsDaLoja = vi.fn()
vi.mock('@/lib/wordpress/store', () => ({ getStoreProductsDaLoja: () => getStoreProductsDaLoja() }))
vi.mock('@/lib/wordpress/store-ranking', () => ({ ordenarPrateleira: (p: unknown[]) => p }))

import { GET } from './route'

const prod = (id: number, category: string, extra: object = {}) => ({ id, acf: { affiliate_url: 'https://x', category, is_hidden: false, ...extra } })
const req = (qs: string) => new NextRequest(`http://localhost/api/loja/produtos?${qs}`)

describe('GET /api/loja/produtos', () => {
    beforeEach(() => getStoreProductsDaLoja.mockResolvedValue([prod(1, 'kbeauty'), prod(2, 'kbeauty'), prod(3, 'snacks'), prod(4, 'kbeauty', { is_hidden: true })]))

    it('sem ids nem categoria válida responde 400', async () => {
        expect((await GET(req('x=1'))).status).toBe(400)
        expect((await GET(req('categoria=Inválida!'))).status).toBe(400)
    })
    it('por ids devolve na ordem pedida e ignora produto escondido ou inexistente', async () => {
        const j = await (await GET(req('ids=3,1,4,99'))).json()
        expect(j.produtos.map((p: { id: number }) => p.id)).toEqual([3, 1])
    })
    it('por categoria devolve só a categoria, sem os excluídos', async () => {
        const j = await (await GET(req('categoria=kbeauty&excluir=1'))).json()
        expect(j.produtos.map((p: { id: number }) => p.id)).toEqual([2])
    })
})
