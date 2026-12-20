import { describe, expect, it } from 'vitest'
import { fusoValido, horaParaOLeitor, horaValida, instanteDoEvento } from './hora'

describe('hora do evento no fuso do leitor', () => {
  it('18h de Seul são 6h em São Paulo, no mesmo dia', () => {
    expect(instanteDoEvento('2027-02-10', '18:00', 'Asia/Seoul')).toBe(Date.UTC(2027, 1, 10, 9, 0))
    const r = horaParaOLeitor('2027-02-10', '18:00', 'Asia/Seoul', 'America/Sao_Paulo', 'pt-BR')
    expect(r).toMatchObject({ local: '18:00', leitor: '06:00', dia: 0, igual: false })
  })
  it('meia-noite e meia em Seul cai no dia anterior no Brasil', () => {
    const r = horaParaOLeitor('2027-02-10', '00:30', 'Asia/Seoul', 'America/Sao_Paulo', 'pt-BR')
    expect(r).toMatchObject({ leitor: '12:30', dia: -1 })
  })
  it('para quem está em Tóquio, 18h de Seul é 18h: não repete', () => {
    expect(horaParaOLeitor('2027-02-10', '18:00', 'Asia/Seoul', 'Asia/Tokyo', 'ja')).toMatchObject({ igual: true, dia: 0 })
  })
  it('respeita o horário de verão do fuso do evento', () => {
    // Londres em julho é UTC+1; em janeiro, UTC+0.
    expect(instanteDoEvento('2027-07-10', '20:00', 'Europe/London')).toBe(Date.UTC(2027, 6, 10, 19, 0))
    expect(instanteDoEvento('2027-01-10', '20:00', 'Europe/London')).toBe(Date.UTC(2027, 0, 10, 20, 0))
  })
  it('entrada inválida não quebra: devolve nulo', () => {
    expect(instanteDoEvento('2027-02-10', '25:00', 'Asia/Seoul')).toBeNull()
    expect(instanteDoEvento('data', '18:00', 'Asia/Seoul')).toBeNull()
    expect(horaParaOLeitor('2027-02-10', '18:00', 'Marte/Olimpo', 'America/Sao_Paulo', 'pt-BR')).toBeNull()
    expect(horaParaOLeitor('2027-02-10', '18:00', 'Asia/Seoul', 'nao-existe', 'pt-BR')).toBeNull()
    expect(horaValida('09:05')).toBe(true)
    expect(horaValida('9:5')).toBe(false)
    expect(fusoValido('Asia/Seoul')).toBe(true)
    expect(fusoValido('')).toBe(false)
  })
})
