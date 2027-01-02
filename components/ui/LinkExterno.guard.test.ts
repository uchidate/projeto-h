import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const RAIZ = process.cwd()
const PASTAS = ['app', 'components']

function arquivos(dir: string): string[] {
    return readdirSync(dir).flatMap(nome => {
        const caminho = join(dir, nome)
        if (statSync(caminho).isDirectory()) return nome === 'node_modules' ? [] : arquivos(caminho)
        return /\.(tsx|jsx)$/.test(nome) && !/\.test\./.test(nome) ? [caminho] : []
    })
}

describe('link externo', () => {
    it('só o LinkExterno abre link em outra aba (target="_blank" fora dele é o rel esquecido de amanhã)', () => {
        const fora = PASTAS.flatMap(p => arquivos(join(RAIZ, p)))
            .filter(f => !f.endsWith(join('components', 'ui', 'LinkExterno.tsx')))
            .filter(f => /target=["{]\s*["']?_blank/.test(readFileSync(f, 'utf8')))
            .map(f => f.replace(RAIZ + '/', ''))
        expect(fora, 'use <LinkExterno tipo="…"> de @/components/ui/LinkExterno').toEqual([])
    })
})
