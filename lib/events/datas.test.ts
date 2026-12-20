import { describe, expect, it } from 'vitest'
import { dataCurta, dataLonga, diasDaSemana, mesCurto, mesEAno } from './datas'
import { lugarNoIdioma } from './lugares'

describe('datas da agenda', () => {
    it('português: igual ao que a agenda sempre mostrou', () => {
        expect(dataCurta('2099-01-02', 'pt-BR')).toBe('02 jan')
        expect(dataCurta('2099-09-05', 'pt-BR')).toBe('05 set')
        expect(dataLonga('2099-01-05', 'pt-BR')).toBe('5 de janeiro de 2099')
        expect(mesEAno(2099, 3, 'pt-BR')).toBe('Março 2099')
        expect(diasDaSemana('pt-BR')).toEqual(['D', 'S', 'T', 'Q', 'Q', 'S', 'S'])
        expect(mesCurto('2099-01-02', 'pt-BR')).toBe('jan')
    })
    it('inglês, espanhol e japonês', () => {
        expect(dataCurta('2099-01-02', 'en')).toBe('02 jan')
        expect(dataLonga('2099-01-05', 'en')).toBe('January 5, 2099')
        expect(dataLonga('2099-01-05', 'es')).toMatch(/5 de enero de 2099/)
        expect(dataLonga('2099-01-05', 'ja')).toBe('2099年1月5日')
        expect(dataCurta('2099-01-05', 'ja')).toBe('1月5日')
        expect(mesEAno(2099, 3, 'en')).toBe('March 2099')
    })
    it('o dia não anda com o fuso: virada de mês e de ano', () => {
        expect(dataLonga('2099-12-31', 'en')).toBe('December 31, 2099')
        expect(dataLonga('2100-01-01', 'en')).toBe('January 1, 2100')
    })
})

describe('nomes de lugar', () => {
    it('traduz cidade e país, e deixa em paz o que não conhece', () => {
        expect(lugarNoIdioma('Tóquio, Japão', 'en')).toBe('Tokyo, Japan')
        expect(lugarNoIdioma('Cidade do México', 'es')).toBe('Ciudad de México')
        expect(lugarNoIdioma('Seul', 'ja')).toBe('ソウル')
        expect(lugarNoIdioma('Saitama (encore)', 'en')).toBe('Saitama (encore)')
        expect(lugarNoIdioma('Seul (encore)', 'en')).toBe('Seoul (encore)')
        expect(lugarNoIdioma('Lugar Inventado', 'en')).toBe('Lugar Inventado')
    })
    it('português não muda', () => {
        expect(lugarNoIdioma('Tóquio, Japão', 'pt')).toBe('Tóquio, Japão')
    })
})
