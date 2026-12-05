// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { AgendaDoFa } from './AgendaDoFa'
import { arquivoDeCalendario, eNoBrasil, porVir, quando, type EventoDaAgenda } from '@/lib/events/agenda'

vi.mock('@/components/i18n/LocalizedLink', () => ({ default: ({ href, children, ...p }: { href: string; children: React.ReactNode }) => <a href={href} {...p}>{children}</a> }))

const evento = (id: number, grupoId: number, inicio: string, cidade: string, extra: Partial<EventoDaAgenda> = {}): EventoDaAgenda =>
    ({ id, grupoId, inicio, fim: inicio, cidade, local: 'Arena', brasil: false, fonte: 'F', ...extra })

const EVENTOS = [evento(1, 10, '2099-01-05', 'Auckland'), evento(2, 20, '2099-01-02', 'Taipé'), evento(3, 10, '2099-03-18', 'São Paulo', { brasil: true, materia: 'show-sp' })]
const GRUPOS = [{ id: 10, slug: 'a', nome: 'Grupo A', foto: '' }, { id: 20, slug: 'b', nome: 'Grupo B', foto: '' }]

afterEach(cleanup)

describe('agenda do fã', () => {
    it('regras: Brasil, o que já passou, quanto falta e o fim exclusivo do calendário', () => {
        expect(eNoBrasil('São Paulo', '')).toBe(true)
        expect(eNoBrasil('Taipé', '')).toBe(false)
        expect(porVir([evento(9, 1, '2000-01-01', 'X'), ...EVENTOS], '2099-01-01').map(e => e.id)).toEqual([2, 1, 3])
        expect(quando(EVENTOS[1], '2099-01-01')).toBe('amanhã')
        const ics = arquivoDeCalendario(EVENTOS[0], 'Grupo A')
        expect(ics).toContain('DTSTART;VALUE=DATE:20990105')
        expect(ics).toContain('DTEND;VALUE=DATE:20990106')
    })

    it('abre em quem toca no Brasil, troca de grupo e abre a parada', () => {
        render(<AgendaDoFa eventos={EVENTOS} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        expect(screen.getByText('🇧🇷 NO BRASIL')).toBeTruthy()
        expect(screen.getByRole('link', { name: 'Ler a matéria' }).getAttribute('href')).toBe('/blog/show-sp')
        fireEvent.click(screen.getByRole('button', { name: 'Grupo B' }))
        expect(screen.getByText('PRÓXIMA PARADA')).toBeTruthy()
        expect(screen.queryByRole('link', { name: 'Ler a matéria' })).toBeNull()
        fireEvent.click(screen.getByRole('button', { name: /02 jan ?Taipé/ }))
        expect(screen.getByText(/fonte: F/)).toBeTruthy()
    })

    it('na página completa, o calendário e a lista trazem todas as datas', () => {
        render(<AgendaDoFa eventos={EVENTOS} grupos={GRUPOS} hojeDoServidor="2099-01-01" completa />)
        expect(screen.getByText('Todas as datas · 3')).toBeTruthy()
        expect(screen.queryByText('Ver agenda completa →')).toBeNull()
    })
})
