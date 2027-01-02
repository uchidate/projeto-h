// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LinkExterno, REL_DO_LINK_EXTERNO, type TipoDeLinkExterno } from './LinkExterno'

describe('LinkExterno', () => {
    it('abre em outra aba com noopener noreferrer por padrão', () => {
        render(<LinkExterno href="https://example.com">Fonte</LinkExterno>)
        const a = screen.getByRole('link', { name: 'Fonte' })
        expect(a.getAttribute('target')).toBe('_blank')
        expect(a.getAttribute('rel')).toBe('noopener noreferrer')
        expect(a.getAttribute('href')).toBe('https://example.com')
    })

    it('todo tipo mantém noopener e noreferrer', () => {
        for (const tipo of Object.keys(REL_DO_LINK_EXTERNO) as TipoDeLinkExterno[]) {
            expect(REL_DO_LINK_EXTERNO[tipo]).toContain('noopener')
            expect(REL_DO_LINK_EXTERNO[tipo]).toContain('noreferrer')
        }
    })

    it('cada tipo acrescenta só o que é seu', () => {
        expect(REL_DO_LINK_EXTERNO.patrocinado.split(' ')).toContain('sponsored')
        expect(REL_DO_LINK_EXTERNO.nofollow.split(' ')).toContain('nofollow')
        expect(REL_DO_LINK_EXTERNO['patrocinado-nofollow'].split(' ')).toEqual(expect.arrayContaining(['sponsored', 'nofollow']))
        expect(REL_DO_LINK_EXTERNO.perfil.split(' ')).toContain('me')
        expect(REL_DO_LINK_EXTERNO.normal).not.toMatch(/sponsored|nofollow/)
    })

    it('repassa className, aria-label e data-*', () => {
        render(<LinkExterno href="https://x.com" className="a" aria-label="Ir" data-bloco="b">x</LinkExterno>)
        const a = screen.getByLabelText('Ir')
        expect(a.className).toBe('a')
        expect(a.getAttribute('data-bloco')).toBe('b')
    })
})
