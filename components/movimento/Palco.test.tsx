// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Palco } from './Palco'

vi.mock('./Animacoes', () => ({ Revelar: ({ children }: { children: React.ReactNode }) => <>{children}</> }))

const musicas = [{ titulo: 'Growl', ano: '2013', youtube: 'I3dezFzsNss' }, { titulo: 'Love Shot', ano: '2018', youtube: 'pSudEWBAYRE' }]

describe('Palco', () => {
    it('só carrega o YouTube depois do toque, e troca de música pela lista', () => {
        const { container } = render(<Palco grupo="EXO" texto="x" foto={{ src: '/a.webp', posicao: '50% 30%' }} musicas={musicas} />)
        expect(container.querySelector('iframe')).toBeNull()
        fireEvent.click(screen.getByRole('button', { name: /Love Shot/ }))
        expect(container.querySelector('iframe')?.getAttribute('src')).toContain('youtube-nocookie.com/embed/pSudEWBAYRE')
    })
})
