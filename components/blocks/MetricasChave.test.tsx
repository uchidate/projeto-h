// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MetricasChave } from './MetricasChave'

const metrica = (n: number) => ({ value: String(1000 * n), label: `Rótulo ${n}`, source_url: `https://example.com/${n}` })

describe('MetricasChave — contrato do bloco', () => {
    it('sem métricas não desenha número nenhum', () => {
        const { container } = render(<MetricasChave metrics={[]} accent="#fff" />)
        expect(container.querySelector('dl')).toBeNull()
        expect(container.textContent).toBe('')
    })

    it('uma métrica vira só o número em destaque, sem grade', () => {
        const { container } = render(<MetricasChave metrics={[metrica(1)]} accent="#fff" />)
        expect(screen.getAllByText('Rótulo 1').length).toBeGreaterThan(0)
        expect(container.querySelector('dl.sm\\:grid')).toBeNull()
    })

    it('as demais métricas ficam na grade e mantêm o link da fonte', () => {
        const { container } = render(<MetricasChave metrics={[metrica(1), metrica(2), metrica(3)]} accent="#fff" />)
        expect(container.querySelectorAll('dl.sm\\:grid > div')).toHaveLength(2)
        expect(container.querySelector('a[href="https://example.com/2"]')).not.toBeNull()
    })
})
