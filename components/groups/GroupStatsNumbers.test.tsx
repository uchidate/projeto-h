// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { GroupStatsNumbers } from './GroupStatsNumbers'

vi.mock('next-intl', () => ({
    useTranslations: () => (k: string, v?: { date?: string }) => (v?.date ? `${k} ${v.date}` : k),
}))

describe('GroupStatsNumbers', () => {
    it('não renderiza nada quando não há stats', () => {
        const { container } = render(<GroupStatsNumbers stats={[]} accent="#000" />)
        expect(container).toBeEmptyDOMElement()
    })

    it('mostra rótulo e valor de cada stat, sem animação', () => {
        render(<GroupStatsNumbers stats={[
            { label: 'Membros', value: '7' },
            { label: 'Álbuns', value: '12' },
            { label: 'Fãs', value: '50000' },
        ]} accent="#000" />)
        expect(screen.getByText('Membros')).toBeInTheDocument()
        expect(screen.getAllByText('12').length).toBeGreaterThan(0)
        expect(screen.getAllByText('50000').length).toBeGreaterThan(0)
    })

    it('mostra a descrição como contexto e a fonte como link', () => {
        render(<GroupStatsNumbers stats={[
            { label: 'Vendas', value: '5 mi', description: 'Soma de álbuns', source_url: 'https://fonte.example/x', as_of: '2026' },
        ]} accent="#000" />)
        expect(screen.getByText('Soma de álbuns')).toBeInTheDocument()
        expect(document.querySelector('a[href="https://fonte.example/x"]')).not.toBeNull()
    })
})
