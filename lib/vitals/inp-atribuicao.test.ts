// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { descreverAlvo, detalharInp } from './inp-atribuicao'

const entrada = (duration: number, ini = 0, fim = 0, alvo?: Node) => ({
    name: 'click', startTime: 100, duration, processingStart: 100 + ini, processingEnd: 100 + ini + fim, target: alvo,
})

describe('detalharInp', () => {
    it('divide a pior interação em atraso, processamento e desenho', () => {
        const d = detalharInp(300, [entrada(120, 10, 20), entrada(300, 150, 90)])
        expect(d).toMatchObject({ tipoEvento: 'click', atrasoEntrada: 150, processamento: 90, desenho: 60 })
    })

    it('ignora INP dentro da meta', () => {
        expect(detalharInp(200, [entrada(200, 10, 10)])).toBeNull()
    })

    it('ignora quando não há entradas ou faltam as marcas de tempo', () => {
        expect(detalharInp(400, [])).toBeNull()
        expect(detalharInp(400, undefined)).toBeNull()
        expect(detalharInp(400, [{ name: 'click', startTime: 0, duration: 400 }])).toBeNull()
    })

    it('nunca devolve fase negativa', () => {
        const d = detalharInp(250, [{ name: 'click', startTime: 100, duration: 250, processingStart: 90, processingEnd: 80 }])
        expect(d).toMatchObject({ atrasoEntrada: 0, processamento: 0 })
    })
})

describe('descreverAlvo', () => {
    it('usa o aria-label do botão', () => {
        const b = document.createElement('button')
        b.setAttribute('aria-label', 'Ouvir: Song')
        expect(descreverAlvo(b)).toBe('button:Ouvir: Song')
    })

    it('corta o texto longo', () => {
        const b = document.createElement('a')
        b.textContent = 'x'.repeat(100)
        expect(descreverAlvo(b)).toBe(`a:${'x'.repeat(40)}`)
    })

    it('não lê o valor de campo digitado', () => {
        const i = document.createElement('input')
        i.value = 'segredo'
        expect(descreverAlvo(i)).toBe('input')
    })

    it('trata alvo ausente', () => {
        expect(descreverAlvo(null)).toBe('desconhecido')
    })
})
