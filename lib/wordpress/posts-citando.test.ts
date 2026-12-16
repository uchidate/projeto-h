import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getPostsCitando } from './posts'

const m = vi.hoisted(() => ({ opcional: vi.fn(), comTotal: vi.fn() }))
vi.mock('./client', async importOriginal => ({
    ...(await importOriginal<typeof import('./client')>()),
    wpBuscarOpcional: m.opcional,
    wpFetchWithTotal: m.comTotal,
}))

const urlDaBuscaDePosts = () => m.comTotal.mock.calls[0][0] as string

describe('getPostsCitando', () => {
    beforeEach(() => {
        m.opcional.mockReset()
        m.comTotal.mockReset().mockResolvedValue({ items: [{ id: 1 }], total: 1, totalPages: 1 })
    })

    it('com o nome no índice busca os posts por include, sem search', async () => {
        m.opcional.mockResolvedValue({ indexado: true, ids: [9, 8, 7, 6, 5] })
        await getPostsCitando('Nongshim', { perPage: 3, includeContent: false })
        const url = urlDaBuscaDePosts()
        expect(url).toContain('include=9%2C8%2C7')
        expect(url).not.toContain('search=')
    })

    it('índice que diz "nenhuma matéria" devolve vazio sem consultar os posts', async () => {
        m.opcional.mockResolvedValue({ indexado: true, ids: [] })
        expect(await getPostsCitando('Nongshim')).toEqual({ items: [], total: 0, totalPages: 0 })
        expect(m.comTotal).not.toHaveBeenCalled()
    })

    it('nome fora do índice volta à busca de texto', async () => {
        m.opcional.mockResolvedValue({ indexado: false, ids: [] })
        await getPostsCitando('Nongshim', { perPage: 4 })
        expect(urlDaBuscaDePosts()).toContain('search=Nongshim')
    })

    it('falha ao ler o índice também volta à busca', async () => {
        m.opcional.mockRejectedValue(new Error('fora do ar'))
        await getPostsCitando('Nongshim')
        expect(urlDaBuscaDePosts()).toContain('search=Nongshim')
    })
})
