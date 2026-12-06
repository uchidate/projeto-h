import { describe, expect, it } from 'vitest'
import { anteriorDe, registrar, type Parada } from './trilha'

const p = (caminho: string, rotulo: string | null = null): Parada => ({ caminho, rotulo })

describe('trilha de navegação', () => {
    it('cada página nova entra no fim', () => {
        const t = registrar(registrar([], p('/pt/artists', 'Artistas'), false), p('/pt/artists/kim', 'Kim Woo-bin'), false)
        expect(t.map(x => x.caminho)).toEqual(['/pt/artists', '/pt/artists/kim'])
    })

    it('recarregar a mesma página não duplica e mantém o rótulo já conhecido', () => {
        const t = registrar([p('/pt/artists', 'Artistas')], p('/pt/artists', null), false)
        expect(t).toEqual([p('/pt/artists', 'Artistas')])
    })

    it('voltar pelo histórico tira a página atual da trilha', () => {
        const t = registrar([p('/a', 'A'), p('/b', 'B')], p('/a', null), true)
        expect(t).toEqual([p('/a', 'A')])
    })

    it('abrir por link uma página já visitada é navegação nova, não volta', () => {
        const t = registrar([p('/a', 'A'), p('/b', 'B')], p('/a', null), false)
        expect(t.map(x => x.caminho)).toEqual(['/a', '/b', '/a'])
    })

    it('avançar pelo histórico para uma página nova entra na trilha', () => {
        const t = registrar([p('/a'), p('/b')], p('/c'), true)
        expect(t.map(x => x.caminho)).toEqual(['/a', '/b', '/c'])
    })

    it('limita o tamanho da trilha', () => {
        let t: Parada[] = []
        for (let i = 0; i < 50; i++) t = registrar(t, p(`/p${i}`), false)
        expect(t).toHaveLength(30)
        expect(t[t.length - 1].caminho).toBe('/p49')
    })

    it('anteriorDe devolve a página de onde a pessoa veio', () => {
        expect(anteriorDe([p('/a', 'A'), p('/b', 'B')], '/b')).toEqual(p('/a', 'A'))
    })

    it('anteriorDe é nulo se a trilha não termina na página atual ou não há anterior', () => {
        expect(anteriorDe([p('/a'), p('/b')], '/a')).toBeNull()
        expect(anteriorDe([p('/a')], '/a')).toBeNull()
        expect(anteriorDe([], '/a')).toBeNull()
    })
})
