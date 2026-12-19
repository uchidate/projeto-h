// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

const { trackProductClick } = vi.hoisted(() => ({ trackProductClick: vi.fn() }))
vi.mock('@/lib/analytics', () => ({ trackProductClick }))

import { AmazonForaDoBrasil } from './AmazonForaDoBrasil'

function comFuso(fuso: string) {
    vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ timeZone: fuso } as Intl.ResolvedDateTimeFormatOptions)
}

describe('AmazonForaDoBrasil', () => {
    afterEach(() => {
        vi.restoreAllMocks()
        trackProductClick.mockClear()
    })

    it('no fuso do Brasil não mostra nada', () => {
        comFuso('America/Sao_Paulo')
        const { container } = render(<AmazonForaDoBrasil tipo="grupo" slug="bts" />)
        expect(container).toBeEmptyDOMElement()
    })

    it('fora do Brasil mostra os itens com o ID dos EUA e o aviso de afiliado', () => {
        comFuso('America/New_York')
        render(<AmazonForaDoBrasil tipo="grupo" slug="bts" />)
        const primeiro = screen.getAllByRole('link')[0]
        expect(primeiro.getAttribute('href')).toContain('amazon.com/s?k=')
        expect(primeiro.getAttribute('href')).toContain('tag=hallyuhub-20')
        expect(primeiro.getAttribute('rel')).toContain('sponsored')
        expect(screen.getByText(/earns from qualifying purchases/)).toBeTruthy()
    })

    it('leva à página com todos os itens em inglês', () => {
        comFuso('America/New_York')
        render(<AmazonForaDoBrasil tipo="grupo" slug="bts" />)
        expect(screen.getByRole('link', { name: 'See all picks' }).getAttribute('href')).toBe('/en/loja')
    })

    it('no Reino Unido usa a loja e o ID britânicos', () => {
        comFuso('Europe/London')
        render(<AmazonForaDoBrasil tipo="producao" slug="squid-game" />)
        expect(screen.getAllByRole('link')[0].getAttribute('href')).toContain('amazon.co.uk')
    })

    it('o clique registra a loja amazon, o contexto e a posição', () => {
        comFuso('America/New_York')
        render(<AmazonForaDoBrasil tipo="artista" slug="lisa" />)
        fireEvent.click(screen.getAllByRole('link')[1])
        expect(trackProductClick).toHaveBeenCalledWith(expect.objectContaining({ store: 'amazon', contexto: 'amazon:artista:lisa', posicao: 2 }))
    })
})
