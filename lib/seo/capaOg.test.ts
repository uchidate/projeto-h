import { describe, expect, it } from 'vitest'
import { capaLimpaParaOg } from './capaOg'

const media = (width?: number, height?: number, source_url = 'https://x/capa.jpg') => ({
    'wp:featuredmedia': [{ source_url, media_details: { width, height } }],
})

describe('capaLimpaParaOg', () => {
    it('usa a capa com 1200 px ou mais, com as medidas reais', () => {
        expect(capaLimpaParaOg(media(1200, 800))).toEqual({ url: 'https://x/capa.jpg', width: 1200, height: 800 })
        expect(capaLimpaParaOg(media(1080, 1315))).toBeNull()
    })
    it('entrega a URL do www, sem o redirecionamento do domínio puro', () => {
        expect(capaLimpaParaOg(media(1200, 800, 'https://hallyuhub.com.br/wp-content/uploads/a.jpg'))?.url).toBe('https://www.hallyuhub.com.br/wp-content/uploads/a.jpg')
        expect(capaLimpaParaOg(media(1200, 800, 'https://cdn.exemplo.com/a.jpg'))?.url).toBe('https://cdn.exemplo.com/a.jpg')
    })
    it('recusa capa pequena, sem medidas ou sem mídia', () => {
        expect(capaLimpaParaOg(media(900, 600))).toBeNull()
        expect(capaLimpaParaOg(media(undefined, undefined))).toBeNull()
        expect(capaLimpaParaOg(media(1600, 900, ''))).toBeNull()
        expect(capaLimpaParaOg(undefined)).toBeNull()
        expect(capaLimpaParaOg({})).toBeNull()
    })
})
