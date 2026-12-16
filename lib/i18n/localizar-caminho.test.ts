// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { localizarCaminho } from './localizar-caminho'

describe('localizarCaminho', () => {
    it('português ganha /pt, inclusive loja; home, arquivo e API ficam', () => {
        expect(localizarCaminho('/artists/iu', 'pt')).toBe('/pt/artists/iu')
        expect(localizarCaminho('/loja/grupo/bts?x=1#a', 'pt')).toBe('/pt/loja/grupo/bts?x=1#a')
        for (const c of ['/', '/api/home', '/feed.xml', '/pt/artists/iu', '/en/artists/iu']) expect(localizarCaminho(c, 'pt')).toBe(c)
    })
    it('prefixa rotas de mesmo caminho', () => {
        expect(localizarCaminho('/artists/iu', 'en')).toBe('/en/artists/iu')
        expect(localizarCaminho('/groups', 'en')).toBe('/en/groups')
        expect(localizarCaminho('/', 'en')).toBe('/en')
    })
    it('traduz o caminho quando difere entre idiomas, mantendo query e âncora', () => {
        expect(localizarCaminho('/comidas/kimchi', 'en')).toBe('/en/foods/kimchi')
        expect(localizarCaminho('/empresas/grupo/cj?x=1#a', 'en')).toBe('/en/companies/group/cj?x=1#a')
        expect(localizarCaminho('/calendario', 'en')).toBe('/en/calendar')
        expect(localizarCaminho('/guias/skincare', 'en')).toBe('/en/guides/skincare')
    })
    it('rota estática vence rota com parâmetro', () => {
        expect(localizarCaminho('/artists/birthdays', 'en')).toBe('/en/artists/birthdays')
    })
    it('externo, âncora, já prefixado e fora do registro passam intactos', () => {
        for (const c of ['https://x.com/a', '//cdn.x/a', '#topo', '/en/artists/iu', '/api/home', '/loja/x']) {
            expect(localizarCaminho(c, 'en')).toBe(c)
        }
    })
})

import { localizarHtml, localizarLinksEm } from './localizar-caminho'

describe('localizarHtml', () => {
    it('reescreve href interno e deixa externo, âncora e texto', () => {
        const h = '<a href="/artists/lisa">Lisa</a> <a href=\'/comidas/kimchi\'>k</a> <a href="https://x.com/a">x</a> <a href="#n">n</a> /artists/iu'
        expect(localizarHtml(h, 'en')).toBe('<a href="/en/artists/lisa">Lisa</a> <a href=\'/en/foods/kimchi\'>k</a> <a href="https://x.com/a">x</a> <a href="#n">n</a> /artists/iu')
        expect(localizarHtml(h, 'pt')).toBe('<a href="/pt/artists/lisa">Lisa</a> <a href=\'/pt/comidas/kimchi\'>k</a> <a href="https://x.com/a">x</a> <a href="#n">n</a> /artists/iu')
    })
    it('percorre objetos e listas', () => {
        expect(localizarLinksEm({ a: ['<a href="/groups/bts">b</a>', 3], b: null }, 'en')).toEqual({ a: ['<a href="/en/groups/bts">b</a>', 3], b: null })
    })
})
