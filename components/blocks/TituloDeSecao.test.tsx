// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TituloDeSecao } from './TituloDeSecao'

describe('TituloDeSecao — contrato do bloco', () => {
    it('leva o id da seção e mostra o título', () => {
        const { container } = render(<TituloDeSecao id="discografia" title="Discografia" accent="#ff0066" />)
        expect(container.querySelector('#discografia')).not.toBeNull()
        expect(screen.getByText('Discografia')).toBeInTheDocument()
    })

    it('o rótulo (eyebrow) é opcional e aparece quando vem', () => {
        const { rerender } = render(<TituloDeSecao id="a" title="Título" accent="#000" />)
        expect(screen.queryByText('Rótulo 02')).toBeNull()
        rerender(<TituloDeSecao id="a" eyebrow="Rótulo 02" title="Título" accent="#000" />)
        expect(screen.getByText('Rótulo 02')).toBeInTheDocument()
    })
})
