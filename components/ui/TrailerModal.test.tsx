// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TrailerModal } from './TrailerModal'

const props = { titulo: 'Drama X', rotulo: 'Trailer', fechar: 'Fechar trailer', className: 'x' }

describe('TrailerModal', () => {
    it('abre o vídeo numa janela, sem sair da página, e fecha com Esc', () => {
        render(<TrailerModal {...props} url="https://www.youtube.com/watch?v=abcdefghijk" />)
        expect(screen.queryByRole('dialog')).toBeNull()
        fireEvent.click(screen.getByRole('button', { name: /Trailer/ }))
        const iframe = screen.getByRole('dialog').querySelector('iframe')
        expect(iframe?.getAttribute('src')).toContain('youtube-nocookie.com/embed/abcdefghijk')
        fireEvent.keyDown(window, { key: 'Escape' })
        expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('fecha pelo botão de fechar', () => {
        render(<TrailerModal {...props} url="https://youtu.be/abcdefghijk" />)
        fireEvent.click(screen.getByRole('button', { name: /Trailer/ }))
        fireEvent.click(screen.getAllByRole('button', { name: 'Fechar trailer' })[0])
        expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('endereço que não é do YouTube continua link comum', () => {
        render(<TrailerModal {...props} url="https://vimeo.com/123" />)
        const a = screen.getByRole('link')
        expect(a.getAttribute('href')).toBe('https://vimeo.com/123')
    })
})
