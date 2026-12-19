import { describe, expect, it } from 'vitest'
import { GET, revalidate } from './route'

const robotsTxt = await GET().text()

describe('robots.txt', () => {
    it('bloqueia os filtros de guia (plataforma, ano, gênero) em português e inglês', () => {
        for (const caminho of ['guias', 'guides']) {
            for (const param of ['platform', 'year', 'genre']) expect(robotsTxt).toContain(`Disallow: /*/${caminho}/*${param}=`)
        }
    })

    // `page` e `type` têm cliques no Search Console (37 e 25 em 90 dias); bloquear cortaria a paginação dos guias.
    it('não bloqueia paginação nem tipo', () => {
        expect(robotsTxt).not.toMatch(/Disallow:[^\n]*(page|type)=/)
        expect(robotsTxt).not.toMatch(/Disallow: \/\*\/guias\/\*?\?/)
    })

    it('os robôs de busca de IA também recebem o bloqueio, pois o grupo próprio ignora o do `*`', () => {
        const grupoIA = robotsTxt.split('User-agent: OAI-SearchBot')[1]!.split('User-agent: GPTBot')[0]!
        expect(grupoIA).toContain('Disallow: /*/guias/*platform=')
    })

    it('segue servindo texto simples', () => {
        expect(GET().headers.get('content-type')).toContain('text/plain')
        expect(robotsTxt).toContain('Sitemap:')
    })

    // Sem isto o Next manda s-maxage de 1 ano e uma mudança no arquivo fica presa na borda sem expurgo manual.
    it('renova em até 1 hora, não em 1 ano', () => {
        expect(revalidate).toBe(3600)
    })
})
