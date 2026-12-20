// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { AgendaDoFa } from './AgendaDoFa'
import type { EventoDaAgenda } from '@/lib/events/agenda'

vi.mock('@/components/i18n/LocalizedLink', () => ({ default: ({ href, children, ...p }: { href: string; children: React.ReactNode }) => <a href={href} {...p}>{children}</a> }))

const base = { grupoId: 10, local: '', brasil: false, fonte: 'F' }
const EVENTOS: EventoDaAgenda[] = [
    { ...base, id: 1, inicio: '2099-01-05', fim: '2099-01-05', cidade: 'Auckland' },
    { ...base, id: 2, inicio: '2099-01-20', fim: '2099-01-20', cidade: '', tipo: 'lancamento', titulo: 'Novo álbum X' },
]
const GRUPOS = [{ id: 10, slug: 'a', nome: 'Grupo A', foto: '' }]

beforeEach(() => window.localStorage.clear())
afterEach(cleanup)

describe('agenda com lançamento', () => {
    it('o lançamento aparece na linha do tempo pelo nome, no lugar da cidade', () => {
        render(<AgendaDoFa eventos={EVENTOS} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        expect(screen.getByRole('button', { name: /Novo álbum X/ })).toBeTruthy()
        expect(screen.getByRole('button', { name: /Auckland/ })).toBeTruthy()
    })
    it('ao abrir o lançamento, o tipo aparece como selo', () => {
        render(<AgendaDoFa eventos={EVENTOS} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        fireEvent.click(screen.getByRole('button', { name: /Novo álbum X/ }))
        expect(screen.getAllByText('Lançamento').length).toBeGreaterThan(0)
    })
    it('grupo sem show: "Próxima data" e "Na agenda", sem falar de estrada nem de parada', () => {
        const so = [{ ...base, id: 3, inicio: '2099-01-20', fim: '2099-01-20', cidade: '', tipo: 'estreia' as const, titulo: 'Drama X' }]
        render(<AgendaDoFa eventos={so} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        expect(screen.getByText('PRÓXIMA DATA')).toBeTruthy()
        expect(screen.getByText(/Na agenda · 1 data/)).toBeTruthy()
        expect(screen.queryByText(/PRÓXIMA PARADA|Na estrada/)).toBeNull()
    })
    it('com show no grupo, continua "Na estrada"', () => {
        render(<AgendaDoFa eventos={EVENTOS} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        expect(screen.getByText(/Na estrada/)).toBeTruthy()
    })
    it('estreia mostra o formato e o elenco', () => {
        const so = [{ ...base, id: 4, inicio: '2099-01-20', fim: '2099-01-20', cidade: '', tipo: 'estreia' as const, titulo: 'Drama X', formato: 'serie' as const, elenco: 'Jeongyeon, Nayeon' }]
        render(<AgendaDoFa eventos={so} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        expect(screen.getAllByText('Série · com Jeongyeon, Nayeon').length).toBeGreaterThan(0)
    })
})
