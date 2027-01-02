import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const RAIZ = process.cwd()

/**
 * Arquivos que inserem HTML que NÃO vem do WordPress: JSON-LD (`serializeJsonLd`), CSS e scripts do próprio
 * site. Qualquer outro `dangerouslySetInnerHTML` tem que passar pelo HtmlDoWordPress.
 */
const PERMITIDOS = new Set([
    'components/ui/HtmlDoWordPress.tsx',
    'components/blocks/AnaliseEditorial.tsx', // <style> do bloco
    'components/groups/GroupDetailPage.tsx', // <style> da página
    'components/guias/hub/comum.tsx', // JSON-LD
    'components/layout/SiteShell.tsx', // scripts do próprio site
    'components/profiles/ProfileProseStyles.tsx', // <style>
    'components/seo/BreadcrumbSchema.tsx',
    'components/seo/FAQSchema.tsx',
    'components/seo/JsonLd.tsx',
    'components/seo/SEOProvider.tsx',
])

function arquivos(dir: string): string[] {
    return readdirSync(dir).flatMap(nome => {
        const caminho = join(dir, nome)
        if (statSync(caminho).isDirectory()) return nome === 'node_modules' ? [] : arquivos(caminho)
        return /\.(tsx|jsx)$/.test(nome) && !/\.test\./.test(nome) ? [caminho] : []
    })
}

describe('HTML do WordPress', () => {
    it('só o HtmlDoWordPress insere HTML na página (fora os arquivos de JSON-LD, CSS e scripts do site)', () => {
        const fora = ['app', 'components']
            .flatMap(p => arquivos(join(RAIZ, p)))
            .map(f => f.replace(RAIZ + '/', ''))
            .filter(f => !PERMITIDOS.has(f))
            .filter(f => readFileSync(join(RAIZ, f), 'utf8').includes('dangerouslySetInnerHTML'))
        expect(fora, 'use <HtmlDoWordPress html={…} /> de @/components/ui/HtmlDoWordPress').toEqual([])
    })

    it('os arquivos permitidos continuam usando o recurso (a lista não acumula entradas mortas)', () => {
        const mortos = [...PERMITIDOS].filter(f => !readFileSync(join(RAIZ, f), 'utf8').includes('dangerouslySetInnerHTML'))
        expect(mortos).toEqual([])
    })
})
