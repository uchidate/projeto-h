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
    it('lê todas as páginas quando a base passa de 100 eventos', async () => {
        const um = (id: number) => ({ id, meta: { ev_inicio: '2099-01-05', ev_cidade: 'X', ev_grupo_ids: [1] } })
        wpBuscarOpcional.mockReset()
        wpBuscarOpcional
            .mockResolvedValueOnce(Array.from({ length: 100 }, (_, i) => um(i + 1)))
            .mockResolvedValueOnce(Array.from({ length: 9 }, (_, i) => um(i + 101)))
        expect(await getEventos()).toHaveLength(109)
        expect(wpBuscarOpcional).toHaveBeenCalledTimes(2)
        expect(String(wpBuscarOpcional.mock.calls[1][0])).toContain('page=2')
    })
    it('traz o link de ingressos e o estado da venda, e ignora link que não é http', async () => {
        wpBuscarOpcional.mockReset()
        wpBuscarOpcional.mockResolvedValue([
            { id: 4, meta: { ev_inicio: '2099-01-05', ev_cidade: 'X', ev_grupo_ids: [1], ev_ingressos_url: 'https://tickets.example/x', ev_venda: 'aberta' } },
            { id: 5, meta: { ev_inicio: '2099-01-06', ev_cidade: 'Y', ev_grupo_ids: [1], ev_ingressos_url: 'javascript:alert(1)', ev_venda: 'qualquer' } },
        ])
        const [a, b] = await getEventos()
        expect(a).toMatchObject({ ingressos: 'https://tickets.example/x', venda: 'aberta' })
        expect(b.ingressos).toBeUndefined()
        expect(b.venda).toBeUndefined()
    })
    it('lançamento sem cidade entra com o nome; show sem cidade continua de fora', async () => {
        wpBuscarOpcional.mockReset()
        wpBuscarOpcional.mockResolvedValue([
            { id: 6, title: { rendered: 'BTS: Novo &#8211; &amp; álbum' }, meta: { ev_tipo: 'lancamento', ev_inicio: '2099-02-01', ev_grupo_ids: [47] } },
            { id: 7, title: { rendered: 'BTS: Sem cidade' }, meta: { ev_tipo: 'show', ev_inicio: '2099-02-02', ev_grupo_ids: [47] } },
            { id: 8, title: { rendered: '' }, meta: { ev_tipo: 'lancamento', ev_inicio: '2099-02-03', ev_grupo_ids: [47] } },
            { id: 9, title: { rendered: 'BTS: Seul' }, meta: { ev_inicio: '2099-02-04', ev_cidade: 'Seul', ev_grupo_ids: [47] } },
        ])
        const r = await getEventos()
        expect(r.map(e => e.id)).toEqual([6, 9])
        expect(r[0]).toMatchObject({ tipo: 'lancamento', titulo: 'Novo – & álbum', cidade: '' })
        expect(r[1].tipo).toBe('show')
    })

    it('estreia mostra só o nome da obra: o "estreia de" já está no rótulo do tipo', async () => {
        wpBuscarOpcional.mockResolvedValue([
            { id: 10, title: { rendered: 'TWICE: estreia de 신병 더 무비 &#8211; X' }, meta: { ev_tipo: 'estreia', ev_inicio: '2099-02-01', ev_grupo_ids: [1] } },
        ])
        expect((await getEventos())[0]).toMatchObject({ tipo: 'estreia', titulo: '신병 더 무비 – X' })
    })
})
