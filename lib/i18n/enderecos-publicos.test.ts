// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { destinoEmPt } from './endereco-pt.mjs'
import { ROTAS_MIGRADAS } from './rotas-migradas.mjs'
import { urlPublica } from './url-publica'

/**
 * Guarda do endereço público: endereço escrito à mão sem idioma vira um redirecionamento a mais em cada
 * clique, um canonical errado ou um hreflang que o buscador ignora. Aqui reprova antes de chegar ao ar.
 */
const RAIZ = process.cwd()
const fontes = (pasta: string): string[] => readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome)
    if (statSync(caminho).isDirectory()) return fontes(caminho)
    return /\.tsx?$/.test(nome) && !/\.test\./.test(nome) ? [caminho] : []
})
const ARQUIVOS = ['app', 'components', 'lib'].flatMap((p) => fontes(join(RAIZ, p)))

const SEGMENTOS = [...new Set(ROTAS_MIGRADAS.map(({ pt }) => pt.split('/')[1]).filter(Boolean))].join('|')

function achados(padrao: RegExp): string[] {
    return ARQUIVOS.flatMap((arquivo) => readFileSync(arquivo, 'utf8').split('\n')
        .flatMap((linha, i) => (padrao.test(linha) && !/^\s*(\*|\/\/)/.test(linha) ? [`${relative(RAIZ, arquivo)}:${i + 1}`] : [])))
}

describe('endereço público', () => {
    it('ninguém concatena o domínio com uma página: usa urlPublica ou href', () => {
        expect(achados(new RegExp(`(SITE_URL|siteUrl|BASE_URL)\\}/(pt/)?(${SEGMENTOS})(?![\\w.-])`))).toEqual([])
    })

    it('canonical e URL relativos de página em português levam /pt', () => {
        expect(achados(new RegExp(`(canonical|const url)\\s*[:=]\\s*[\`'"]/(${SEGMENTOS})(?![\\w.-])`))).toEqual([])
    })

    it('ninguém monta o prefixo de idioma à mão: quem sabe o prefixo é href, urlPublica e localizarCaminho', () => {
        const aMao = /DEFAULT_LOCALE\s*\?\s*(''|""|``)\s*:\s*`\/\$\{|locale\s*===?\s*'pt'\s*\?\s*(''|""|``)\s*:/
        expect(achados(aMao).filter((a) => !a.startsWith('lib/i18n/'))).toEqual([])
    })

    it('hreflang sai de um lugar só', () => {
        expect(achados(/languages\[[^\]]*\]\s*=/).filter((a) => !a.startsWith('lib/i18n/'))).toEqual([])
    })

    it('toda rota em português redireciona do endereço antigo', () => {
        const semRedirecionamento = ROTAS_MIGRADAS.map((r) => r.pt).filter((pt) => pt !== '/' && destinoEmPt(pt) !== `/pt${pt}`)
        expect(semRedirecionamento).toEqual([])
    })

    it('arquivos e API não redirecionam', () => {
        for (const c of ['/', '/robots.txt', '/sitemap-static.xml', '/feed.xml', '/ads.txt', '/api/health', '/i/123', '/en/blog', '/pt/blog']) {
            expect(destinoEmPt(c)).toBeNull()
        }
    })

    it('urlPublica põe o idioma, menos na home em português', () => {
        expect(urlPublica('/blog/x')).toMatch(/\/pt\/blog\/x$/)
        expect(urlPublica('/comidas/kimchi', 'en')).toMatch(/\/en\/foods\/kimchi$/)
        expect(urlPublica('/')).not.toMatch(/\/pt/)
    })
})
