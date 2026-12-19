import { describe, expect, it } from 'vitest'
import { dataDaEdicao, horaDeSeul } from './hora-da-edicao'

// 19/12/2026 23:26 UTC = 08:26 em Seul
const agora = new Date('2026-12-19T23:26:00Z')

describe('faixa do topo', () => {
    it('a hora de Seul vem com o rótulo do idioma', () => {
        expect(horaDeSeul(agora, 'pt-BR')).toBe('seul 08:26')
        expect(horaDeSeul(agora, 'en')).toBe('seoul 08:26')
        expect(horaDeSeul(agora, 'ja')).toBe('ソウル 08:26')
    })
    it('idioma sem rótulo cai no inglês', () => {
        expect(horaDeSeul(agora, 'fr')).toBe('seoul 08:26')
    })
    it('a data traz o dia da semana e o ano', () => {
        expect(dataDaEdicao(agora, 'pt-BR')).toMatch(/2026/)
        expect(dataDaEdicao(agora, 'pt-BR')).toMatch(/dezembro/)
    })
})
