// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { alturaDaAncora } from './ancora-google'

function anuncio(top: number, height: number, atributos: Record<string, string> = { 'data-anchor-status': 'displayed' }) {
    const ins = document.createElement('ins')
    ins.className = 'adsbygoogle'
    for (const [k, v] of Object.entries(atributos)) ins.setAttribute(k, v)
    ins.getBoundingClientRect = () => ({ top, height, bottom: top + height }) as DOMRect
    document.body.replaceChildren(ins)
}

describe('alturaDaAncora', () => {
    it('devolve o quanto a âncora de baixo ocupa', () => {
        anuncio(700, 100)
        expect(alturaDaAncora(document, 800)).toBe(100)
    })

    it('ignora âncora no topo, fechada, vinheta e a recolhida para fora da tela', () => {
        anuncio(0, 100)
        expect(alturaDaAncora(document, 800)).toBe(0)
        anuncio(700, 100, { 'data-anchor-status': 'dismissed' })
        expect(alturaDaAncora(document, 800)).toBe(0)
        anuncio(0, 800, { 'data-vignette-loaded': 'true' })
        expect(alturaDaAncora(document, 800)).toBe(0)
        anuncio(800, 100)
        expect(alturaDaAncora(document, 800)).toBe(0)
    })
})
