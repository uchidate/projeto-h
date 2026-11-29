import { describe, it, expect, beforeEach } from 'vitest'
import { registrarErroDeRequisicao } from './erros'
import { metricas, reiniciarMetricas } from './registry'

async function valor(tipo: string) {
    const m = (await metricas().registro.getMetricsAsJSON()).find((x) => x.name.endsWith('_request_errors_total'))
    const vals = (m as unknown as { values: { value: number; labels: Record<string, string> }[] }).values
    return vals.find((v) => v.labels.tipo === tipo)?.value
}

describe('registrarErroDeRequisicao', () => {
    beforeEach(() => reiniciarMetricas())

    it('a série já existe em 0 antes do primeiro erro', async () => {
        for (const t of ['render', 'route', 'action', 'proxy']) expect(await valor(t)).toBe(0)
    })

    it('soma por tipo de rota', async () => {
        registrarErroDeRequisicao('route')
        registrarErroDeRequisicao('route')
        registrarErroDeRequisicao('action')
        expect(await valor('route')).toBe(2)
        expect(await valor('action')).toBe(1)
        expect(await valor('render')).toBe(0)
    })

    it('tipo desconhecido cai em render, sem criar série nova', async () => {
        registrarErroDeRequisicao('/blog/x?q=1')
        expect(await valor('render')).toBe(1)
        const m = (await metricas().registro.getMetricsAsJSON()).find((x) => x.name.endsWith('_request_errors_total'))
        expect((m as unknown as { values: unknown[] }).values).toHaveLength(4)
    })
})
