// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, within, cleanup } from '@testing-library/react'
import { NaTela } from './NaTela'
import { obrasNaTela, temCarreiraNaTela } from '@/lib/artists/naTela'
import { __limparMarcasParaTeste } from '@/lib/obras/marcadas'
import type { WPProduction } from '@/lib/wordpress/types'

vi.mock('next-intl', () => ({
    useTranslations: () => (key: string) => key,
    useLocale: () => 'pt',
}))
vi.mock('@/lib/analytics', () => ({ trackConteudoMarcado: vi.fn() }))

const obra = (i: number, ano: number): WPProduction => ({
    id: i, slug: `obra-${i}`, status: 'publish', date: '2020-01-01', modified: '', title: { rendered: `Obra ${i}` },
    content: { rendered: '' }, excerpt: { rendered: '' }, featured_media: 0, acf: { year: ano, type: 'drama' },
} as WPProduction)

const obras = obrasNaTela(Array.from({ length: 11 }, (_, i) => obra(i + 1, 2010 + i)))
const desenhar = () => render(<NaTela titulo="Filmes de X" kicker="Linha do tempo" obras={obras} accent="#f36" />)

describe('NaTela', () => {
    afterEach(cleanup)
    beforeEach(() => {
        window.localStorage.clear()
        __limparMarcasParaTeste()
    })

    it('põe todas as obras no HTML, da mais recente para a mais antiga', () => {
        const { container } = desenhar()
        for (let i = 1; i <= 11; i++) expect(container.querySelector(`a[href$="/productions/obra-${i}"]`)).not.toBeNull()
        expect(obras[0].ano).toBe(2020)
    })

    it('"já vi" guarda no aparelho, e tocar de novo desfaz', () => {
        desenhar()
        const botao = screen.getByRole('button', { name: 'jaVi: Obra 11' })
        fireEvent.click(botao)
        expect(botao.getAttribute('aria-pressed')).toBe('true')
        expect(window.localStorage.getItem('hh-obras-v1')).toBe('{"obra-11":"vi"}')
        fireEvent.click(botao)
        expect(window.localStorage.getItem('hh-obras-v1')).toBe('{}')
    })

    it('quem recusou o banner marca só durante a visita', () => {
        window.localStorage.setItem('hh-consent-v1', JSON.stringify({ decision: 'denied', version: 1, decidedAt: new Date().toISOString() }))
        desenhar()
        fireEvent.click(screen.getByRole('button', { name: 'queroVer: Obra 11' }))
        expect(window.localStorage.getItem('hh-obras-v1')).toBeNull()
    })

    it('o filtro "quero ver" deixa só o que foi marcado', () => {
        const { container } = desenhar()
        fireEvent.click(screen.getByRole('button', { name: 'queroVer: Obra 3' }))
        fireEvent.click(screen.getByRole('button', { name: 'filtro.quero' }))
        const titulos = [...container.querySelectorAll('h3')].map(h => h.textContent)
        expect(titulos).toEqual(['Obra 3'])
    })

    it('o mapa tem um botão por ano', () => {
        const { container } = desenhar()
        expect(within(container.querySelector('ol')!).getAllByRole('button')).toHaveLength(11)
    })

    it('só existe com 4 obras em 2 anos', () => {
        expect(temCarreiraNaTela(obras.slice(0, 3))).toBe(false)
        expect(temCarreiraNaTela(obras.slice(0, 4))).toBe(true)
        expect(temCarreiraNaTela(obrasNaTela([1, 2, 3, 4].map(i => obra(i, 2020))))).toBe(false)
    })
})
