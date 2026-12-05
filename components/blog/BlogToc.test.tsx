// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { act } from 'react'
import { BlogToc } from './BlogToc'
import { GuiaNaBarra } from './GuiaNaBarra'
import { posicaoNaLeitura, tempoRestante, type Titulo } from './guiaDeLeitura'

const heading = (id: string, text: string, level: 2 | 3 = 2): Titulo => ({ id, text, level })
const lista = (n: number) => Array.from({ length: n }, (_, i) => heading(`h${i}`, `Heading ${i}`))

/** Cria os títulos no DOM; `topos[id]` diz onde cada um está na janela e pode mudar entre rolagens. */
const topos: Record<string, number> = {}
function montarNoDom(headings: Titulo[]) {
    headings.forEach((h, i) => {
        const el = document.createElement('h2')
        el.id = h.id
        topos[h.id] = 600 + i * 400
        Object.defineProperty(el, 'offsetHeight', { value: 20, configurable: true })
        el.getBoundingClientRect = () => ({ top: topos[h.id], bottom: topos[h.id] + 20 }) as DOMRect
        document.body.appendChild(el)
    })
}
/** Rola até a seção `n` estar na linha de leitura. */
function rolarAte(headings: Titulo[], n: number) {
    headings.forEach((h, i) => { topos[h.id] = 100 + (i - n) * 400 })
    act(() => { window.dispatchEvent(new Event('scroll')) })
}

beforeEach(() => {
    document.body.innerHTML = ''
    vi.stubGlobal('CSS', { escape: (s: string) => s })
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { cb(0); return 0 })
    vi.stubGlobal('cancelAnimationFrame', () => {})
})
afterEach(() => vi.unstubAllGlobals())

describe('posição na leitura', () => {
    it('antes da primeira seção, nada está em andamento', () => {
        expect(posicaoNaLeitura([500, 900], 1300, 180)).toEqual({ atual: -1, secao: 0, total: 0 })
    })

    it('mede o avanço dentro da seção e no texto todo', () => {
        expect(posicaoNaLeitura([-20, 380], 780, 180)).toEqual({ atual: 0, secao: 0.5, total: 0.25 })
        expect(posicaoNaLeitura([-900, -500], -100, 180)).toEqual({ atual: 1, secao: 1, total: 1 })
    })

    it('tempo: de leitura no começo, restante no meio e concluída no fim', () => {
        expect([tempoRestante(4, 0), tempoRestante(4, 0.5), tempoRestante(4, 0.9), tempoRestante(4, 1), tempoRestante(undefined, 0)])
            .toEqual(['4 min de leitura', 'faltam 2 min', 'falta 1 min', 'leitura concluída', null])
    })
})

describe('BlogToc', () => {
    const montar = (headings: Titulo[]) => { montarNoDom(headings); return render(<BlogToc headings={headings} minutos={4} />) }

    it.each([[[]], [[heading('a', 'Intro')]], [[heading('a', 'Intro'), heading('r', 'Referências')]]])('não renderiza sem dois passos', (headings) => {
        const { container } = render(<BlogToc headings={headings as Titulo[]} />)
        expect(container).toBeEmptyDOMElement()
    })

    it('"Referências" não é passo: vira atalho no rodapé', () => {
        montar([heading('a', 'A'), heading('b', 'B'), heading('r', 'Referências')])
        expect(screen.getAllByRole('listitem')).toHaveLength(2)
        expect(screen.getByRole('link', { name: /Referências/ })).toHaveAttribute('href', '#r')
    })

    it('no começo nenhum passo está ativo; ao rolar, marca onde está', () => {
        const headings = lista(3)
        montar(headings)
        expect(screen.getByText('4 min de leitura')).toBeInTheDocument()
        expect(document.querySelector('[aria-current="step"]')).toBeNull()
        rolarAte(headings, 1)
        expect(document.querySelector('[aria-current="step"]')?.getAttribute('href')).toBe('#h1')
        expect(screen.getByText(/faltam? \d min/)).toBeInTheDocument()
    })

    it('lista longa mostra uma janela com contadores', () => {
        const headings = lista(10)
        montar(headings)
        expect(screen.getAllByRole('listitem')).toHaveLength(5)
        expect(screen.getByText('5 seções abaixo')).toBeInTheDocument()
        rolarAte(headings, 8)
        expect(screen.getByText('5 seções acima')).toBeInTheDocument()
        expect(screen.queryByText(/seções abaixo/)).toBeNull()
    })

    it('com o mouse sobre o índice, a janela não desliza', () => {
        const headings = lista(10)
        montar(headings)
        const nav = screen.getByRole('navigation', { name: 'Neste artigo' })
        fireEvent.mouseEnter(nav)
        rolarAte(headings, 8)
        expect(screen.queryByRole('link', { name: /Heading 8/ })).toBeNull()
        fireEvent.mouseLeave(nav)
        expect(screen.getByRole('link', { name: /Heading 8/ })).toBeInTheDocument()
    })
})

describe('GuiaNaBarra', () => {
    it('mostra o título até a primeira seção; depois a seção atual, que abre e fecha o guia', () => {
        const headings = lista(3)
        montarNoDom(headings)
        render(<GuiaNaBarra headings={headings} minutos={3} titulo="Meu artigo" />)
        expect(screen.getByText('Meu artigo')).toBeInTheDocument()
        rolarAte(headings, 1)
        const botao = screen.getByRole('button', { name: /Heading 1\s*2\/3/ })
        fireEvent.click(botao)
        expect(screen.getByRole('navigation', { name: 'Neste artigo' })).toBeInTheDocument()
        fireEvent.click(screen.getByRole('link', { name: /Heading 2/ }))
        expect(screen.queryByRole('navigation', { name: 'Neste artigo' })).toBeNull()
    })
})
