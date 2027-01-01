import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { ExploreTambem } from './ExploreTambem'

describe('ExploreTambem', () => {
    it('não desenha nada sem entidade', () => {
        expect(renderToStaticMarkup(<ExploreTambem entities={undefined} />)).toBe('')
        expect(renderToStaticMarkup(<ExploreTambem entities={{ artists: [], productions: [], groups: [], foods: [], companies: [] }} />)).toBe('')
    })

    it('um link por ficha, artista repetido só uma vez, com o rótulo do tipo', () => {
        const html = renderToStaticMarkup(<ExploreTambem entities={{
            artists: [{ id: 1, slug: 'a', name: 'A', image: null }, { id: 1, slug: 'a', name: 'A', image: null }],
            productions: [{ id: 3, slug: 'p', title: 'P', image: null }],
            foods: [{ id: 5, slug: 'f', title: 'F', image: null, category: null, spicy_level: 5 }],
            companies: [{ id: 7, slug: 'c', title: 'C', image: null, industry: null, is_chaebol: true }],
        } as never} />)
        expect(html.match(/href="/g)).toHaveLength(4)
        expect(html).toContain('/artists/a')
        expect(html).toContain('Produção')
        expect(html).toContain('🌶🌶🌶')
        expect(html).toContain('Chaebol · ')
    })
})
