import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Trava contra o cache de 5 minutos escondido: o Next adota o MENOR `revalidate` entre a página e todos os fetches
 * dela, e o `getPosts` cai em 300 s quando a chamada não diz nada. Em 19/12/2026 uma chamada assim, só em
 * português, prendeu as fichas de artista e grupo em s-maxage=300 sem que nada quebrasse.
 *
 * Regra: toda chamada de `getPosts` por menção (`mentionsType`), que é a das fichas e páginas de entidade, precisa
 * informar `revalidate`. Quem escolhe o tempo é quem conhece a página; o padrão não decide por ela.
 */
const RAIZ = process.cwd()
const PASTAS = ['components', 'app', 'lib']

function arquivos(dir: string): string[] {
    return readdirSync(dir).flatMap(nome => {
        const caminho = join(dir, nome)
        if (nome === 'node_modules' || nome === '.next') return []
        if (statSync(caminho).isDirectory()) return arquivos(caminho)
        return /\.(ts|tsx)$/.test(nome) && !/\.test\.(ts|tsx)$/.test(nome) ? [caminho] : []
    })
}

/** Texto de cada `getPosts(...)` do arquivo, com os parênteses casados. */
export function chamadasDeGetPosts(codigo: string): string[] {
    const chamadas: string[] = []
    for (const m of codigo.matchAll(/\bgetPosts\(/g)) {
        let fundo = 1
        let i = m.index + m[0].length
        while (i < codigo.length && fundo > 0) {
            if (codigo[i] === '(') fundo++
            else if (codigo[i] === ')') fundo--
            i++
        }
        chamadas.push(codigo.slice(m.index, i))
    }
    return chamadas
}

describe('getPosts por menção informa o revalidate', () => {
    it('o detector enxerga uma chamada sem revalidate', () => {
        const ruim = chamadasDeGetPosts("const r = await getPosts({ mentionsType: 'artist', perPage: 4 })")
        expect(ruim.filter(c => c.includes('mentionsType') && !/\brevalidate\s*:/.test(c))).toHaveLength(1)
        const boa = chamadasDeGetPosts("await getPosts({ mentionsType: 'artist', revalidate: 21600 })")
        expect(boa.filter(c => c.includes('mentionsType') && !/\brevalidate\s*:/.test(c))).toHaveLength(0)
    })

    it('nenhuma chamada do código de produção esquece o tempo', () => {
        const sem: string[] = []
        for (const pasta of PASTAS) {
            for (const arquivo of arquivos(join(RAIZ, pasta))) {
                for (const chamada of chamadasDeGetPosts(readFileSync(arquivo, 'utf8'))) {
                    if (chamada.includes('mentionsType') && !/\brevalidate\s*:/.test(chamada)) sem.push(`${arquivo.replace(RAIZ + '/', '')}: ${chamada.slice(0, 90)}`)
                }
            }
        }
        expect(sem).toEqual([])
    })
})
