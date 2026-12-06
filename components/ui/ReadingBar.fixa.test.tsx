// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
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
