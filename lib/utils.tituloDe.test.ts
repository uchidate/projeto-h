import { describe, it, expect } from 'vitest'
import { tituloDe, stripHtml } from './utils'

describe('tituloDe', () => {
    it('devolve o título do post sem tags nem entidades', () => {
        expect(tituloDe({ title: { rendered: '<em>BTS</em> &amp; amigos' } })).toBe(stripHtml('<em>BTS</em> &amp; amigos'))
        expect(tituloDe({ title: { rendered: 'IU' } })).toBe('IU')
    })
})
