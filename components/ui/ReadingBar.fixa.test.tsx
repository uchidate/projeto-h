// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ReadingBar } from './ReadingBar'

const base = { backHref: '/groups', backLabel: 'Grupos', title: 'BTS', pageUrl: 'https://x/bts', pageAnchors: [{ href: '#membros', label: 'Integrantes' }] }

describe('ReadingBar · onde estou', () => {
    it('com caminho, fica à vista desde o topo e mostra os degraus até a página', () => {
        render(<ReadingBar {...base} caminho={[{ href: '/', label: 'Início' }, { href: '/groups', label: 'Grupos' }]} />)
        const bar = document.querySelector('[data-reading-bar]') as HTMLElement
        expect(bar.className).toContain('opacity-100')
        const trilha = screen.getByRole('navigation', { name: 'Breadcrumb' })
        expect(trilha.textContent).toContain('Grupos')
        expect(trilha.querySelector('[aria-current="page"]')?.textContent).toBe('BTS')
        expect(screen.getByRole('link', { name: 'Integrantes' })).toBeTruthy()
    })

    it('sem caminho, continua escondida até rolar (artigos)', () => {
        render(<ReadingBar {...base} />)
        const bar = document.querySelector('[data-reading-bar]') as HTMLElement
        expect(bar.className).toContain('opacity-0')
    })
})

describe('ReadingBar · irmãos', () => {
    const irmaos = { grupo: 'BTS', itens: [{ href: '/artists/rm', label: 'RM' }, { href: '/artists/jin', label: 'Jin' }] }
    const caminho = [{ href: '/', label: 'Início' }]

    it('abre o painel com os outros do grupo e fecha com Esc', () => {
        render(<ReadingBar {...base} caminho={caminho} irmaos={irmaos} />)
        expect(screen.queryByRole('link', { name: 'RM' })).toBeNull()
        fireEvent.click(screen.getByRole('button', { name: /Trocar|trocar|switch/i }))
        expect(screen.getByRole('link', { name: 'RM' }).getAttribute('href')).toBe('/artists/rm')
        fireEvent.keyDown(window, { key: 'Escape' })
        expect(screen.queryByRole('link', { name: 'RM' })).toBeNull()
    })

    it('sem irmãos não há botão de troca', () => {
        render(<ReadingBar {...base} caminho={caminho} />)
        expect(screen.queryByRole('button', { name: /Trocar|trocar|switch/i })).toBeNull()
    })
})

describe('ReadingBar · lista de origem', () => {
    const caminho = [{ href: '/', label: 'Início' }]
    const item = (n: number) => ({ href: `/artists/a${n}`, nome: `Artista ${n}`, foto: null })
    const lista = { rotulo: 'Em alta', posicao: 2, total: 3, anterior: item(1), proximo: item(3) }

    it('mostra a seta do próximo e, no painel, anterior e próximo com a posição na lista', () => {
        render(<ReadingBar {...base} lista={lista} caminho={caminho} />)
        expect(document.querySelector('a[data-posicao="proximo"][aria-label]')?.getAttribute('href')).toBe('/artists/a3')
        fireEvent.click(screen.getByRole('button', { name: /Trocar|trocar|switch/i }))
        expect(document.querySelector('[data-posicao="anterior"]')?.getAttribute('href')).toBe('/artists/a1')
        expect(document.querySelector('[data-posicao="proximo"]:not([aria-label])')?.getAttribute('href')).toBe('/artists/a3')
    })

    it('sem lista de origem não há seta nem botão do painel', () => {
        render(<ReadingBar {...base} lista={null} caminho={caminho} />)
        expect(screen.queryByRole('button', { name: /Trocar|trocar|switch/i })).toBeNull()
    })
})
