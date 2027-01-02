// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CitacaoDestacada } from './CitacaoDestacada'

describe('CitacaoDestacada — contrato do bloco', () => {
    it('mostra a fala e o autor', () => {
        render(<CitacaoDestacada quote="Uma fala." author="Fulana" accent="#fff" />)
        expect(screen.getByText('Uma fala.')).toBeInTheDocument()
        expect(screen.getByText('Fulana')).toBeInTheDocument()
    })

    it('contexto e fonte são opcionais e só aparecem quando vêm', () => {
        const { container, rerender } = render(<CitacaoDestacada quote="x" author="Y" accent="#fff" />)
        expect(container.querySelector('a')).toBeNull()
        rerender(<CitacaoDestacada quote="x" author="Y" context="Em 2020" sourceUrl="https://example.com" accent="#fff" />)
        expect(screen.getByText('Em 2020')).toBeInTheDocument()
        expect(container.querySelector('a[href="https://example.com"]')).not.toBeNull()
    })
})
