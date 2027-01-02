import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

/**
 * `toLocaleString()` sem idioma usa o do servidor no SSR e o do navegador no
 * cliente: o número sai diferente nos dois e o React acusa diferença na hidratação.
 * Passe sempre o idioma (`intlLocale(locale)` ou o `locale` de `useLocale()`).
 */
describe('formatação de número e data sempre com idioma', () => {
    it('nenhum toLocale*String() sem argumento', () => {
        let achados = ''
        try {
            achados = execFileSync(
                'git',
                ['grep', '-nE', 'toLocale(Date|Time)?String\\(\\)', '--', 'app', 'components', 'lib', ':!*.test.*'],
                { encoding: 'utf8' },
            ).trim()
        } catch {
            achados = '' // git grep sai com 1 quando não acha nada
        }
        expect(achados).toBe('')
    })
})
