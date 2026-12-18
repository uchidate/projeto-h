import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { limparSonda, sondarWordPress, VALIDADE_SONDA_MS } from './sonda'

describe('sondarWordPress', () => {
    beforeEach(() => limparSonda())
    afterEach(() => vi.unstubAllGlobals())

    it('chamadas simultâneas dividem o mesmo pedido', async () => {
        const fetchMock = vi.fn(async () => Response.json({ slug: 'post' }))
        vi.stubGlobal('fetch', fetchMock)
        const [a, b, c] = await Promise.all([sondarWordPress(1000), sondarWordPress(1000), sondarWordPress(1000)])
        expect(fetchMock).toHaveBeenCalledTimes(1)
        expect([a.ok, b.ok, c.ok]).toEqual([true, true, true])
    })

    it('o resultado bom vale 30 s e depois disso pede de novo', async () => {
        const fetchMock = vi.fn(async () => Response.json({ slug: 'post' }))
        vi.stubGlobal('fetch', fetchMock)
        let agora = 1_000_000
        await sondarWordPress(1000, () => agora)
        agora += VALIDADE_SONDA_MS - 1
        await sondarWordPress(1000, () => agora)
        expect(fetchMock).toHaveBeenCalledTimes(1)
        agora += 2
        await sondarWordPress(1000, () => agora)
        expect(fetchMock).toHaveBeenCalledTimes(2)
    })

    it('resposta que não é o tipo post é inválida', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => Response.json({ namespaces: ['wp/v2'] })))
        expect(await sondarWordPress(1000)).toMatchObject({ ok: false, reason: 'invalid-response' })
    })
})
