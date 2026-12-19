import { describe, expect, it, vi } from 'vitest'

const { getPosts } = vi.hoisted(() => ({ getPosts: vi.fn(async () => ({ items: [], total: 0, totalPages: 0 })) }))
vi.mock('@/lib/wordpress/posts', () => ({ getPosts }))

import { getArtigosDeAlbum, ligarArtigosAosAlbuns, REVALIDAR_S } from './albumArticles'

const post = (slug: string, title: string) => ({ slug, title: { rendered: title } })

describe('ligarArtigosAosAlbuns', () => {
    const posts = [post('amortage-jisoo', 'AMORTAGE, o primeiro EP de Jisoo: faixas, créditos, vendas e paradas'), post('outro', 'Guia de K-pop')]

    it('liga pelo título do álbum, ignorando qualificadores de edição', () => {
        const r = ligarArtigosAosAlbuns([{ id: '1', title: 'AMORTAGE' }, { id: '2', title: 'AMORTAGE (Deluxe)' }], posts)
        expect(r).toEqual({ '1': '/blog/amortage-jisoo', '2': '/blog/amortage-jisoo' })
    })

    it('não liga títulos curtos nem álbuns sem artigo', () => {
        const r = ligarArtigosAosAlbuns([{ id: '3', title: 'Blue' }, { id: '4', title: 'Outro Disco Qualquer' }], [post('x', 'Blue Spring, o disco'), ...posts])
        expect(r).toEqual({})
    })

    it('exige o título inteiro como palavras, não como pedaço de palavra', () => {
        const r = ligarArtigosAosAlbuns([{ id: '5', title: 'AMORTAGES' }], posts)
        expect(r).toEqual({})
    })
})

describe('getArtigosDeAlbum', () => {
    // Regressão: sem revalidate explícito o getPosts usa 300 s e prende a ficha inteira em 5 minutos de cache.
    it('pede o cache de 6 h da página, não o padrão de 5 minutos', async () => {
        await getArtigosDeAlbum('artist', 'lisa')
        expect(REVALIDAR_S).toBe(21600)
        expect(getPosts).toHaveBeenCalledWith(expect.objectContaining({ mentionsType: 'artist', mentionsSlug: 'lisa', revalidate: 21600 }))
    })
})
