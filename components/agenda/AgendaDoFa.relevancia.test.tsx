// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { AgendaDoFa } from './AgendaDoFa'
import { CHAVE_GRUPOS_VISTOS } from '@/lib/events/meus-grupos'
import type { EventoDaAgenda } from '@/lib/events/agenda'

vi.mock('@/components/i18n/LocalizedLink', () => ({ default: ({ href, children, ...p }: { href: string; children: React.ReactNode }) => <a href={href} {...p}>{children}</a> }))

const evento = (id: number, grupoId: number, inicio: string, cidade: string, extra: Partial<EventoDaAgenda> = {}): EventoDaAgenda =>
    ({ id, grupoId, inicio, fim: inicio, cidade, local: 'Arena', brasil: false, fonte: 'F', ...extra })

const EVENTOS = [evento(1, 10, '2099-01-05', 'Auckland'), evento(2, 20, '2099-01-02', 'Taipé'), evento(3, 10, '2099-03-18', 'São Paulo', { brasil: true }), evento(4, 30, '2099-02-01', 'Lima')]
const GRUPOS = [{ id: 10, slug: 'a', nome: 'Grupo A', foto: '' }, { id: 20, slug: 'b', nome: 'Grupo B', foto: '' }, { id: 30, slug: 'c', nome: 'Grupo C', foto: '' }]

beforeEach(() => window.localStorage.clear())
afterEach(cleanup)

describe('agenda do fã: relevância por leitor', () => {
    it('sem histórico, abre em quem toca no Brasil', () => {
        render(<AgendaDoFa eventos={EVENTOS} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        expect(screen.getByText('🇧🇷 NO BRASIL')).toBeTruthy()
        expect(screen.queryByRole('button', { name: 'Só os meus grupos' })).toBeNull()
    })

    it('com histórico, abre no grupo visitado, mesmo sem show no Brasil, e põe esse grupo primeiro', () => {
        window.localStorage.setItem(CHAVE_GRUPOS_VISTOS, JSON.stringify([20]))
        render(<AgendaDoFa eventos={EVENTOS} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        expect(screen.getByText('PRÓXIMA PARADA')).toBeTruthy()
        const chips = within(screen.getByRole('group', { name: 'Escolher o grupo' })).getAllByRole('button').map(x => x.textContent)
        expect(chips).toEqual(['Grupo B', 'Grupo A', 'Grupo C'])
    })

    it('"Só os meus grupos" esconde os outros e volta com "Todos os grupos"', () => {
        window.localStorage.setItem(CHAVE_GRUPOS_VISTOS, JSON.stringify([20]))
        render(<AgendaDoFa eventos={EVENTOS} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        fireEvent.click(screen.getByRole('button', { name: 'Só os meus grupos' }))
        expect(screen.queryByRole('button', { name: 'Grupo A' })).toBeNull()
        expect(screen.getByRole('button', { name: 'Grupo B' })).toBeTruthy()
        fireEvent.click(screen.getByRole('button', { name: 'Todos os grupos' }))
        expect(screen.getByRole('button', { name: 'Grupo A' })).toBeTruthy()
    })

    it('se o leitor visitou todos, o filtro não aparece (não haveria o que esconder)', () => {
        window.localStorage.setItem(CHAVE_GRUPOS_VISTOS, JSON.stringify([10, 20, 30]))
        render(<AgendaDoFa eventos={EVENTOS} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        expect(screen.queryByRole('button', { name: 'Só os meus grupos' })).toBeNull()
    })
})
