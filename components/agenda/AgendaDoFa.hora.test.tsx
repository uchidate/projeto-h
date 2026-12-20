// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { AgendaDoFa } from './AgendaDoFa'
import type { EventoDaAgenda } from '@/lib/events/agenda'

vi.mock('@/components/i18n/LocalizedLink', () => ({ default: ({ href, children, ...p }: { href: string; children: React.ReactNode }) => <a href={href} {...p}>{children}</a> }))

const base: EventoDaAgenda = { id: 1, grupoId: 10, inicio: '2099-02-10', fim: '2099-02-10', cidade: 'Seul', local: 'Arena', brasil: false, fonte: 'F', ingressos: 'https://ex.com/t', venda: 'aberta' }
const GRUPOS = [{ id: 10, slug: 'a', nome: 'Grupo A', foto: '' }]

function fusoDoLeitor(fuso: string) {
    const original = Intl.DateTimeFormat.prototype.resolvedOptions
    vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockImplementation(function (this: Intl.DateTimeFormat) {
        return { ...original.call(this), timeZone: fuso }
    })
}

beforeEach(() => { window.localStorage.clear(); window.umami = { track: vi.fn() } })
afterEach(() => { cleanup(); vi.restoreAllMocks(); delete window.umami })

describe('agenda do fã: hora no fuso do leitor', () => {
    it('mostra a hora do local e a do leitor quando diferem', () => {
        fusoDoLeitor('America/Sao_Paulo')
        render(<AgendaDoFa eventos={[{ ...base, hora: '18:00', fuso: 'Asia/Seoul' }]} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        expect(screen.getAllByText(/18:00 · 06:00 no seu horário/).length).toBeGreaterThan(0)
    })

    it('não repete quando o relógio é o mesmo', () => {
        fusoDoLeitor('Asia/Seoul')
        render(<AgendaDoFa eventos={[{ ...base, hora: '18:00', fuso: 'Asia/Seoul' }]} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        expect(screen.queryByText(/no seu horário/)).toBeNull()
        expect(screen.getAllByText(/· 18:00/).length).toBeGreaterThan(0)
    })

    it('sem hora no evento, só a data', () => {
        fusoDoLeitor('America/Sao_Paulo')
        render(<AgendaDoFa eventos={[base]} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        expect(screen.queryByText(/no seu horário/)).toBeNull()
    })
})

describe('agenda do fã: medição de uso', () => {
    it('clique em Ingressos manda agenda_action com grupo e tipo', () => {
        render(<AgendaDoFa eventos={[base]} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        fireEvent.click(screen.getAllByRole('link', { name: 'Ingressos' })[0])
        expect(window.umami?.track).toHaveBeenCalledWith('agenda_action', { action: 'ingressos', place: 'blog', group: 'a', event_type: 'show' })
    })
})
