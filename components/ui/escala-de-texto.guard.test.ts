import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

/**
 * Os tamanhos de texto de 10 a 28 px vivem em `tailwind.config.ts` (`text-sz-10` … `text-sz-28`).
 * Escrever `text-[13px]` à mão volta a espalhar o valor; para mudar um tamanho, mude o token.
 * Tamanhos de exibição grandes (acima de 28 px) seguem livres.
 */
const NA_ESCALA = '(1[0-8]|20|22|24|26|28)'

describe('escala de texto', () => {
    it('nenhum arquivo usa text-[Npx] para um tamanho da escala', () => {
        let achados = ''
        try {
            achados = execFileSync(
                'git',
                ['grep', '-nE', `text-\\[${NA_ESCALA}(\\.5)?px\\]`, '--', 'app', 'components', 'lib', ':!*.test.*'],
                { encoding: 'utf8' },
            ).trim()
        } catch {
            achados = '' // git grep sai com 1 quando não acha nada
        }
        expect(achados).toBe('')
    })
})
