import { describe, it, expect } from 'vitest'
import nextConfig from '../next.config.mjs'
import { producaoFoiRemovida } from './producoes-removidas'

/**
 * Integridade dos redirects de `next.config.mjs`. Cada um é decisão editorial escrita à mão; o que se checa aqui é o
 * que um humano erra sem ver: cadeia (A→B→C: dois saltos, e o Google segue só alguns), destino que é produção
 * removida (redirect para 410), origem repetida e redirect para si mesmo.
 */
type Regra = { source: string; destination: string; permanent?: boolean }

async function carregar(): Promise<Regra[]> {
    const lista = await (nextConfig as { redirects: () => Promise<Regra[]> }).redirects()
    // Só as regras de caminho literal: padrões com `:param` ou regex dependem do request.
    return lista.filter(r => !/[:(*]/.test(r.source) && !/^https?:/.test(r.destination))
}

const semQuery = (d: string) => d.split('?')[0].replace(/\/$/, '')

describe('redirects do next.config', () => {
    it('não tem origem repetida nem redirect para si mesmo', async () => {
        const regras = await carregar()
        const vistas = new Set<string>()
        const repetidas: string[] = []
        for (const r of regras) {
            if (vistas.has(r.source)) repetidas.push(r.source)
            vistas.add(r.source)
        }
        expect(repetidas).toEqual([])
        expect(regras.filter(r => semQuery(r.destination) === r.source.replace(/\/$/, '')).map(r => r.source)).toEqual([])
    })

    it('não encadeia: o destino de um redirect não é a origem de outro', async () => {
        const regras = await carregar()
        const origens = new Map(regras.map(r => [r.source.replace(/\/$/, ''), r.destination]))
        const cadeias = regras
            .filter(r => origens.has(semQuery(r.destination)))
            .map(r => `${r.source} → ${r.destination} → ${origens.get(semQuery(r.destination))}`)
        expect(cadeias).toEqual([])
    })

    it('não leva a produção removida (410)', async () => {
        const regras = await carregar()
        const mortos = regras
            .filter(r => {
                const m = semQuery(r.destination).match(/^(?:\/(?:pt|en|es|ja))?\/productions\/([^/]+)$/)
                return m ? producaoFoiRemovida(m[1]) : false
            })
            .map(r => `${r.source} → ${r.destination}`)
        expect(mortos).toEqual([])
    })
})
