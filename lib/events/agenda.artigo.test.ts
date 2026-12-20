import { describe, expect, it } from 'vitest'
import { eventosDoArtigo, type EventoDaAgenda } from './agenda'

const e = (id: number, grupoId: number, inicio: string, extra: Partial<EventoDaAgenda> = {}): EventoDaAgenda =>
    ({ id, grupoId, inicio, fim: inicio, cidade: 'X', local: '', brasil: false, fonte: 'F', ...extra })

const EVENTOS = [e(1, 10, '2099-01-05'), e(2, 10, '2099-01-09', { materia: 'turne-a' }), e(3, 20, '2099-01-07'), e(4, 10, '2099-02-01'), e(5, 10, '2099-03-01'), e(6, 10, '2000-01-01')]

describe('datas num artigo', () => {
    it('as datas ligadas ao artigo vêm sozinhas', () => {
        expect(eventosDoArtigo(EVENTOS, 'turne-a', [10], '2099-01-01').map(x => x.id)).toEqual([2])
    })
    it('sem data ligada, artigo de um grupo só ganha as próximas dele (até 3), sem as que já passaram', () => {
        expect(eventosDoArtigo(EVENTOS, 'outro', [10, 10], '2099-01-01').map(x => x.id)).toEqual([1, 2, 4])
    })
    it('artigo de vários grupos, ou de nenhum, sem data ligada não ganha nada', () => {
        expect(eventosDoArtigo(EVENTOS, 'outro', [10, 20], '2099-01-01')).toEqual([])
        expect(eventosDoArtigo(EVENTOS, 'outro', [], '2099-01-01')).toEqual([])
    })
})
