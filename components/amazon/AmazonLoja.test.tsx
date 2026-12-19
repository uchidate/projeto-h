// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

const { trackProductClick } = vi.hoisted(() => ({ trackProductClick: vi.fn() }))
vi.mock('@/lib/analytics', () => ({ trackProductClick }))

import { AmazonLoja } from './AmazonLoja'
import { ITENS_AMAZON } from '@/lib/amazon/itens'

function comFuso(fuso: string) {
    vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ timeZone: fuso } as Intl.ResolvedDateTimeFormatOptions)
}

const linksDeProduto = () => screen.getAllByRole('link').filter((a) => a.getAttribute('rel')?.includes('sponsored'))

describe('AmazonLoja', () => {
    afterEach(() => {
        vi.restoreAllMocks()
        trackProductClick.mockClear()
    })

    it('nos EUA lista todos os itens com o ID americano e o aviso de afiliado', () => {
        comFuso('America/New_York')
        render(<AmazonLoja />)
        const links = linksDeProduto()
        expect(links).toHaveLength(ITENS_AMAZON.length)
        expect(links.every((a) => a.getAttribute('href')?.includes('tag=hallyuhub-20'))).toBe(true)
        expect(screen.getByText(/earns from qualifying purchases/)).toBeTruthy()
    })

    it('no Brasil não lista produto: pede a escolha da loja e aponta para a loja brasileira', () => {
        comFuso('America/Sao_Paulo')
        render(<AmazonLoja />)
        expect(linksDeProduto()).toHaveLength(0)
        expect(screen.getByRole('link', { name: /Brazilian store/ }).getAttribute('href')).toBe('/loja')
    })

    it('o texto das categorias aparece mesmo sem loja escolhida (é o que o Google lê)', () => {
        comFuso('America/Sao_Paulo')
        render(<AmazonLoja />)
        expect(screen.getByText(/syncs by Bluetooth/)).toBeTruthy()
        expect(screen.getByRole('heading', { name: 'How this page works' })).toBeTruthy()
    })

    it('quem está no Brasil pode escolher o Reino Unido à mão', () => {
        comFuso('America/Sao_Paulo')
        render(<AmazonLoja />)
        fireEvent.click(screen.getByRole('button', { name: 'United Kingdom' }))
        const links = linksDeProduto()
        expect(links.length).toBeGreaterThan(0)
        expect(links.every((a) => a.getAttribute('href')?.startsWith('https://www.amazon.co.uk/'))).toBe(true)
    })

    it('o clique registra o contexto da página da loja', () => {
        comFuso('America/New_York')
        render(<AmazonLoja />)
        fireEvent.click(linksDeProduto()[0])
        expect(trackProductClick).toHaveBeenCalledWith(expect.objectContaining({ store: 'amazon', contexto: 'amazon:loja' }))
    })
})
