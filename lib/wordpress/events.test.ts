import { describe, expect, it, vi } from 'vitest'

const { wpBuscarOpcional } = vi.hoisted(() => ({ wpBuscarOpcional: vi.fn() }))
vi.mock('./client', () => ({ buildParams: (p: Record<string, unknown>) => `?${new URLSearchParams(p as Record<string, string>)}`, wpBuscarOpcional }))

import { getEventos } from './events'
import { WP_CACHE_TAGS } from './cache'

describe('getEventos', () => {
    it('busca com a tag events, para o script de eventos revalidar a agenda na hora', async () => {
        wpBuscarOpcional.mockResolvedValue([
            { id: 1, meta: { ev_inicio: '2099-01-05', ev_fim: '2099-01-05', ev_cidade: 'Tóquio', ev_grupo_ids: [47], ev_situacao: 'confirmado' } },
        ])
        const eventos = await getEventos()
        expect(eventos).toHaveLength(1)
        expect(wpBuscarOpcional.mock.calls[0][1]).toMatchObject({ tags: [WP_CACHE_TAGS.events] })
    })
    it('adiado e cancelado ficam de fora', async () => {
        wpBuscarOpcional.mockResolvedValue([
            { id: 2, meta: { ev_inicio: '2099-01-05', ev_cidade: 'X', ev_grupo_ids: [1], ev_situacao: 'adiado' } },
            { id: 3, meta: { ev_inicio: '2099-01-05', ev_cidade: 'X', ev_grupo_ids: [1], ev_situacao: 'cancelado' } },
        ])
        expect(await getEventos()).toEqual([])
    })
})
