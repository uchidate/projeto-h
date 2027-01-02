import { describe, it, expect } from 'vitest'
import { tituloDe, stripHtml } from './utils'

describe('tituloDe', () => {
    it('devolve o título do post sem tags nem entidades', () => {
        expect(tituloDe({ title: { rendered: '<em>BTS</em> &amp; amigos' } })).toBe(stripHtml('<em>BTS</em> &amp; amigos'))
        expect(tituloDe({ title: { rendered: 'IU' } })).toBe('IU')
    })
})

import { imagemDe, getWPImage } from './utils'

describe('imagemDe', () => {
    it('é getWPImage com os campos do próprio item', () => {
        const item = { featured_image_url: 'https://x/y.jpg', _embedded: undefined }
        expect(imagemDe(item)).toEqual(getWPImage(item._embedded, item.featured_image_url))
        expect(imagemDe(item)?.src).toBe('https://x/y.jpg')
    })

    it('sem imagem devolve null', () => {
        expect(imagemDe({})).toBeNull()
    })
})
