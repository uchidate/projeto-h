// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { HtmlDoWordPress } from './HtmlDoWordPress'

describe('HtmlDoWordPress', () => {
    it('insere o HTML dentro de um div por padrão, sem alterá-lo', () => {
        const { container } = render(<HtmlDoWordPress html="<p>Olá <strong>mundo</strong></p>" className="prose" />)
        const raiz = container.firstElementChild as HTMLElement
        expect(raiz.tagName).toBe('DIV')
        expect(raiz.className).toBe('prose')
        expect(raiz.innerHTML).toBe('<p>Olá <strong>mundo</strong></p>')
    })

    it('aceita outro elemento e atributos', () => {
        const { container } = render(<HtmlDoWordPress tag="h3" html="Título &amp; mais" id="t" />)
        const raiz = container.firstElementChild as HTMLElement
        expect(raiz.tagName).toBe('H3')
        expect(raiz.id).toBe('t')
        expect(raiz.textContent).toBe('Título & mais')
    })
})
