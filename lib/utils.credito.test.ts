import { describe, expect, it } from 'vitest'
import { getWPImage } from './utils'

describe('getWPImage: crédito da foto', () => {
    const embedded = { 'wp:featuredmedia': [{ source_url: '/f.jpg', alt_text: 'a', caption: { rendered: '<p>Foto: Autor, CC BY 4.0</p>\n' } }] }

    it('devolve a legenda da mídia sem HTML, com ou sem featured_image_url', () => {
        expect(getWPImage(embedded)?.credit).toBe('Foto: Autor, CC BY 4.0')
        expect(getWPImage(embedded, '/g.jpg')?.credit).toBe('Foto: Autor, CC BY 4.0')
    })

    it('sem legenda não cria o campo', () => {
        expect(getWPImage({ 'wp:featuredmedia': [{ source_url: '/f.jpg' }] })).toEqual({ src: '/f.jpg', alt: '' })
    })
})
