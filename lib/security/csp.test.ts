import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildCsp, buildCspBloqueio, buildCspSemEval, buildReportingEndpoints } from './csp.mjs'
import { SECURITY_HEADERS } from './headers.mjs'

const diretivas = new Map(
    buildCsp().split('; ').map(parte => {
        const [nome, ...valores] = parte.split(' ')
        return [nome, valores] as const
    }),
)
const cabecalho = (chave: string) => SECURITY_HEADERS.find(h => h.key === chave)?.value

describe('CSP', () => {
    it('a política completa segue só reportando: bloquear script e anúncio é decisão, não efeito de uma edição', () => {
        expect(cabecalho('Content-Security-Policy-Report-Only')).toBe(`${buildCsp()}, ${buildCspSemEval()}`)
    })

    it('só bloqueia de verdade o que não toca em anúncio, script nem embed', () => {
        expect(cabecalho('Content-Security-Policy')).toBe(buildCspBloqueio())
        const nomes = buildCspBloqueio().split('; ').map(p => p.split(' ')[0]).sort()
        expect(nomes).toEqual(['base-uri', 'frame-ancestors', 'object-src'])
    })

    it('a política de teste é a atual sem unsafe-eval, com relatório próprio', () => {
        const sem = buildCspSemEval()
        expect(sem).not.toContain('unsafe-eval')
        expect(buildCsp()).toContain("'unsafe-eval'")
        expect(sem).toContain('report-uri /api/csp-report?politica=sem-eval')
        expect(sem).toContain('report-to csp-sem-eval')
        expect(buildReportingEndpoints()).toContain('csp-sem-eval="/api/csp-report?politica=sem-eval"')
    })

    it('não repete diretiva, porque o navegador ignora a segunda', () => {
        expect(diretivas.size).toBe(buildCsp().split('; ').length)
    })

    it('não abre origem genérica nem sem https', () => {
        for (const [nome, valores] of diretivas) {
            for (const v of valores) {
                expect(v, nome).not.toMatch(/^(\*|https?:|http:\/\/.*)$/)
                expect(v, nome).not.toContain('*')
            }
        }
    })

    it('ninguém coloca o site em iframe, e plugins e base externa ficam fora', () => {
        expect(diretivas.get('frame-ancestors')).toEqual(["'none'"])
        expect(diretivas.get('object-src')).toEqual(["'none'"])
        expect(diretivas.get('base-uri')).toEqual(["'self'"])
        expect(diretivas.get('form-action')).toEqual(["'self'"])
        expect(cabecalho('X-Frame-Options')).toBe('DENY')
    })

    it('libera os embeds que os artigos usam', () => {
        expect(diretivas.get('frame-src')).toEqual(expect.arrayContaining([
            'https://www.youtube-nocookie.com',
            'https://open.spotify.com',
            'https://www.instagram.com',
            'https://platform.twitter.com',
            'https://www.tiktok.com',
        ]))
    })

    it('libera a medição que o site já usa (Clarity e GA4 regional), host a host', () => {
        expect(diretivas.get('script-src')).toEqual(expect.arrayContaining([
            'https://www.clarity.ms',
            'https://scripts.clarity.ms',
        ]))
        expect(diretivas.get('connect-src')).toEqual(expect.arrayContaining([
            'https://region1.analytics.google.com',
            'https://b.clarity.ms',
        ]))
        expect(diretivas.get('img-src')).toContain('https://c.clarity.ms')
    })

    it('manda o relatório para uma rota que existe, pelos dois mecanismos', () => {
        expect(diretivas.get('report-uri')).toEqual(['/api/csp-report'])
        expect(diretivas.get('report-to')).toEqual(['csp'])
        expect(buildReportingEndpoints()).toMatch(/^csp="\/api\/csp-report", /)
        expect(cabecalho('Reporting-Endpoints')).toBe(buildReportingEndpoints())
        expect(existsSync('app/api/csp-report/route.ts')).toBe(true)
    })
})
