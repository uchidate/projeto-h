import { describe, expect, it } from 'vitest'
import { assinaturaDoPost, ehColuna } from './assinaturas'

const de = (...slugs: string[]) => assinaturaDoPost(slugs.map((slug) => ({ slug })))

describe('assinaturaDoPost', () => {
    it('assina pela editoria da categoria', () => {
        expect(de('noticias-k-pop')).toBe('Lia Andrade')
        expect(de('grupos')).toBe('Caio Ventura')
        expect(de('reality-shows')).toBe('Nina Prado')
        expect(de('k-beauty')).toBe('Bia Moreira')
        expect(de('comida')).toBe('Téo Nakamura')
        expect(de('webtoons')).toBe('Davi Lemos')
    })

    it('com várias categorias vale a mais específica, em qualquer ordem', () => {
        expect(de('k-pop', 'artistas', 'noticias-k-pop')).toBe('Lia Andrade')
        expect(de('cultura', 'k-drama')).toBe('Nina Prado')
        expect(de('k-pop', 'merch')).toBe('Davi Lemos')
        expect(de('k-pop', 'cultura')).toBe('Davi Lemos')
        expect(de('k-pop')).toBe('Caio Ventura')
    })

    it('a tag com o nome de quem assina vence a categoria', () => {
        const noticia = [{ slug: 'noticias-k-pop' }]
        expect(assinaturaDoPost(noticia, [{ slug: 'coluna' }, { slug: 'caio-ventura' }])).toBe('Caio Ventura')
        expect(assinaturaDoPost(noticia, [{ slug: 'teo-nakamura' }])).toBe('Téo Nakamura')
        expect(assinaturaDoPost(noticia, [{ slug: 'cortis' }])).toBe('Lia Andrade')
    })

    it('coluna é marcada pela tag', () => {
        expect(ehColuna([{ slug: 'coluna' }])).toBe(true)
        expect(ehColuna([{ slug: 'cortis' }])).toBe(false)
    })

    it('sem categoria conhecida cai na assinatura geral', () => {
        expect(de()).toBe('Davi Lemos')
        expect(de('uncategorized')).toBe('Davi Lemos')
    })
})
