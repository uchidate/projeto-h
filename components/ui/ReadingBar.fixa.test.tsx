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
        const trilha = screen.getByRole('navigation', { name: 'Caminho de navegação' })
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
        expect(screen.getByRole('link', { name: 'RM' }).getAttribute('href')).toBe('/pt/artists/rm')
        fireEvent.keyDown(window, { key: 'Escape' })
        expect(screen.queryByRole('link', { name: 'RM' })).toBeNull()
    })

    it('sem irmãos não há botão de troca', () => {
        render(<ReadingBar {...base} caminho={caminho} />)
        expect(screen.queryByRole('button', { name: /Trocar|trocar|switch/i })).toBeNull()
    })
})

describe('ReadingBar · sugestões', () => {
    const caminho = [{ href: '/', label: 'Início' }]
    const sugestoes = {
        origem: { rotulo: 'Em alta', href: '/artists?aba=alta' },
        proximo: { href: '/artists/a3', nome: 'Artista 3' },
        itens: [
            { href: '/artists/c1', nome: 'Conexão 1', foto: null, texto: 'Do grupo X', motivo: 'conexao' },
            { href: '/artists/a3', nome: 'Artista 3', foto: null, texto: 'Próximo em Em alta', motivo: 'lista' },
        ],
    }

    it('mostra a seta do próximo e, no painel, de onde veio e cada sugestão com o motivo', () => {
        render(<ReadingBar {...base} sugestoes={sugestoes} caminho={caminho} />)
        expect(document.querySelector('a[aria-label][href="/pt/artists/a3"]')).toBeTruthy()
        fireEvent.click(screen.getByRole('button', { name: /Trocar|trocar|switch/i }))
        expect(screen.getByText('Do grupo X')).toBeTruthy()
        expect(document.querySelector('[data-motivo="conexao"]')?.getAttribute('href')).toBe('/pt/artists/c1')
        expect(document.querySelector('[data-motivo="lista"]')?.getAttribute('href')).toBe('/pt/artists/a3')
        expect(document.querySelector('a[href="/pt/artists?aba=alta"]')).toBeTruthy()
    })

    it('sem sugestões não há seta nem botão do painel', () => {
        render(<ReadingBar {...base} sugestoes={{ itens: [] }} caminho={caminho} />)
        expect(screen.queryByRole('button', { name: /Trocar|trocar|switch/i })).toBeNull()
    })
})
