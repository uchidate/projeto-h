// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { SobreposicaoDeGrao } from './SobreposicaoDeGrao'

describe('SobreposicaoDeGrao — contrato do bloco', () => {
    it('é decorativa: escondida de leitor de tela e sem capturar clique', () => {
        const { container } = render(<SobreposicaoDeGrao />)
        const el = container.firstElementChild as HTMLElement
        expect(el.getAttribute('aria-hidden')).toBe('true')
        expect(el.className).toContain('pointer-events-none')
    })

    it('a opacidade padrão é 0.05 e pode ser trocada por página', () => {
        const { container, rerender } = render(<SobreposicaoDeGrao />)
        expect((container.firstElementChild as HTMLElement).style.opacity).toBe('0.05')
        rerender(<SobreposicaoDeGrao opacity={0.2} />)
        expect((container.firstElementChild as HTMLElement).style.opacity).toBe('0.2')
    })
})
