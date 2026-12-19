import { describe, expect, it } from 'vitest'
import { horaDaEdicao } from './hora-da-edicao'

// 19/12/2026 23:26 UTC = 08:26 em Seul (20/12) = 20:26 em São Paulo = 23:26 em Londres
const agora = new Date('2026-12-19T23:26:00Z')

describe('horaDaEdicao', () => {
    it('mostra Seul e a hora do fuso de quem visita', () => {
        expect(horaDaEdicao(agora, 'pt-BR', 'America/Sao_Paulo')).toMatch(/seul 08:26 · seu horário 20:26$/)
        expect(horaDaEdicao(agora, 'en', 'Europe/London')).toMatch(/seoul 08:26 · your time 23:26$/)
    })
    it('quem está em Seul vê uma hora só', () => {
        expect(horaDaEdicao(agora, 'pt-BR', 'Asia/Seoul')).toMatch(/seul 08:26$/)
    })
    it('idioma sem rótulo próprio cai no inglês', () => {
        expect(horaDaEdicao(agora, 'fr', 'Europe/London')).toMatch(/seoul 08:26 · your time 23:26$/)
    })
    it('sem fuso do navegador usa o do sistema, sem quebrar', () => {
        expect(horaDaEdicao(agora, 'en', undefined)).toMatch(/seoul 08:26 · your time \d\d:\d\d$/)
    })
})
