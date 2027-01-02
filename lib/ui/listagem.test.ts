import { describe, it, expect } from 'vitest'
import { hrefDaListagem } from './listagem'

describe('hrefDaListagem', () => {
    it('sem filtros devolve só o caminho', () => {
        expect(hrefDaListagem('/groups', [['search', undefined], ['type', '']])).toBe('/groups')
    })

    it('mantém a ordem recebida e ignora valores vazios', () => {
        expect(hrefDaListagem('/productions', [['type', 'drama'], ['genre', undefined], ['order', 'recent'], ['search', 'kim']]))
            .toBe('/productions?type=drama&order=recent&search=kim')
    })

    it('page só entra quando não é a primeira, e vai por último', () => {
        expect(hrefDaListagem('/blog', [['tag', 'bts']], '1')).toBe('/blog?tag=bts')
        expect(hrefDaListagem('/blog', [['tag', 'bts']], undefined)).toBe('/blog?tag=bts')
        expect(hrefDaListagem('/blog', [['tag', 'bts']], '3')).toBe('/blog?tag=bts&page=3')
    })

    it('codifica o valor', () => {
        expect(hrefDaListagem('/blog', [['search', 'a b&c']])).toBe('/blog?search=a+b%26c')
    })
})
