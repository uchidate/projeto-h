// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { GradeDeNumeros } from './GradeDeNumeros'

const base = {
    id: 'numeros', idTitulo: 'numeros-x', eyebrow: 'Em números', titulo: 'A escala', numeros: [
        { label: 'Receita', value: '₩1,2 tri', context: 'em 2025', as_of: '2025', source_url: 'https://example.com/r' },
        { label: 'Artistas', value: '40' },
    ],
    rotuloData: (d: string) => `ref. ${d}`, rotuloFonte: 'Fonte',
}

describe('GradeDeNumeros — contrato do bloco', () => {
    it('mostra cabeçalho, rótulo e valor de cada número e usa o id da âncora', () => {
        const { container } = render(<GradeDeNumeros {...base} />)
        expect(container.querySelector('section#numeros[aria-labelledby="numeros-x"]')).not.toBeNull()
        expect(screen.getByText('A escala')).toBeInTheDocument()
        expect(screen.getByText('Receita')).toBeInTheDocument()
        expect(screen.getByText('₩1,2 tri')).toBeInTheDocument()
        expect(screen.getByText('40')).toBeInTheDocument()
    })

    it('contexto, data e fonte só aparecem nos números que os trazem', () => {
        const { container } = render(<GradeDeNumeros {...base} />)
        expect(screen.getByText('em 2025')).toBeInTheDocument()
        expect(screen.getByText('ref. 2025')).toBeInTheDocument()
        expect(container.querySelectorAll('a[href]').length).toBe(1)
        expect(container.querySelector('a[href="https://example.com/r"]')).not.toBeNull()
    })

    it('a nota do cabeçalho é opcional', () => {
        const { rerender } = render(<GradeDeNumeros {...base} />)
        expect(screen.queryByText('Cada número liga à fonte')).toBeNull()
        rerender(<GradeDeNumeros {...base} nota="Cada número liga à fonte" />)
        expect(screen.getByText('Cada número liga à fonte')).toBeInTheDocument()
    })
})
