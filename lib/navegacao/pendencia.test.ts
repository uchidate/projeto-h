import { describe, expect, it } from 'vitest'
import { assinarPendencia, haPendencia, marcarPendente } from './pendencia'

describe('pendencia', () => {
    it('conta toques em andamento e avisa quem assina', () => {
        let avisos = 0
        const parar = assinarPendencia(() => { avisos += 1 })
        const a = marcarPendente()
        const b = marcarPendente()
        expect(haPendencia()).toBe(true)
        a()
        expect(haPendencia()).toBe(true)
        b()
        expect(haPendencia()).toBe(false)
        expect(avisos).toBe(4)
        parar()
    })
    it('desfazer duas vezes não deixa o contador negativo', () => {
        const a = marcarPendente()
        a(); a()
        const b = marcarPendente()
        expect(haPendencia()).toBe(true)
        b()
        expect(haPendencia()).toBe(false)
    })
})
