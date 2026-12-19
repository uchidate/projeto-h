import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ROTAS_MIGRADAS, rewritesDasRotasMigradas } from './rotas-migradas.mjs'
import { href } from './routes'
import { MANIFESTO_DE_ROTAS } from './route-manifest'

// `href` tipa os params por rota; aqui a rota vem de uma lista, então usamos uma assinatura solta.
const hrefSolto = href as unknown as (rota: string, params: Record<string, string> | undefined, locale: 'pt' | 'en') => string

const RAIZ = process.cwd()
// `:slug` (rewrite do Next) e `[slug]` (pasta do App Router) descrevem o mesmo segmento.
const comoPasta = (caminho: string) => caminho.replace(/:(\w+)/g, '[$1]')
const comoRewrite = (caminho: string) => caminho.replace(/\[(\w+)\]/g, ':$1')
const pagina = (grupo: string, caminho: string) => join(RAIZ, 'app', grupo, comoPasta(caminho), 'page.tsx')

/** A página serve o português: escrita à mão com `servePt: true` ou pelo `paginaLocalizada`, que serve por construção. */
const servePt = (texto: string) => /servePt: true|paginaLocalizada[(<]/.test(texto)

describe('rotas migradas para a árvore única', () => {
    it('toda página de app/[locale] que serve o português está registrada (senão /<rota> dá 404, sem rewrite para /pt/...)', () => {
        const base = join(RAIZ, 'app', '[locale]')
        const servemPt: string[] = []
        const varrer = (dir: string, prefixo: string) => {
            for (const d of readdirSync(dir, { withFileTypes: true })) {
                if (!d.isDirectory() || d.name === '[locale]' || d.name === 'filtrado') continue
                const arquivo = join(dir, d.name, 'page.tsx')
                const caminho = `${prefixo}${comoRewrite(d.name)}`
                if (existsSync(arquivo) && servePt(readFileSync(arquivo, 'utf8'))) servemPt.push(caminho)
                varrer(join(dir, d.name), `${caminho}/`)
            }
        }
        varrer(base, '')
        const registradas = ROTAS_MIGRADAS.map((r) => r.interno.slice(1))
        expect(servemPt.filter((n) => !registradas.includes(n))).toEqual([])
    })

    it('fichas pré-geradas devolvem { locale, ... } completo (senão o Next desiste de pré-gerar todos os slugs)', () => {
        const base = join(RAIZ, 'app', '[locale]')
        const ruins: string[] = []
        const varrer = (dir: string) => {
            for (const d of readdirSync(dir, { withFileTypes: true })) {
                if (!d.isDirectory()) continue
                const arquivo = join(dir, d.name, 'page.tsx')
                if (d.name.startsWith('[') && d.name !== '[locale]' && existsSync(arquivo)) {
                    const texto = readFileSync(arquivo, 'utf8')
                    if (servePt(texto) && /generateStaticParams/.test(texto) && !texto.includes('locale: DEFAULT_LOCALE')) ruins.push(arquivo.replace(RAIZ, ''))
                }
                varrer(join(dir, d.name))
            }
        }
        varrer(base)
        expect(ruins).toEqual([])
    })

    it('não repete rota', () => {
        expect(new Set(ROTAS_MIGRADAS.map((r) => r.pt)).size).toBe(ROTAS_MIGRADAS.length)
    })

    it.each(ROTAS_MIGRADAS)('$pt: página única em app/[locale] que serve o português', ({ interno }) => {
        const emIntl = pagina('[locale]', interno)
        expect(existsSync(emIntl), `falta ${emIntl}`).toBe(true)
        // `paginaLocalizada` serve o português por construção; página escrita à mão tem de declarar `servePt: true`.
        const fonte = readFileSync(emIntl, 'utf8')
        expect(servePt(fonte), `${interno} precisa de servePt: true (ou paginaLocalizada)`).toBe(true)
    })

    // Só-PT (manifesto) não tem caminho em outro idioma, então não consta em ROUTES.
    it.each(ROTAS_MIGRADAS.filter((r) => MANIFESTO_DE_ROTAS[r.pt.replace(/:(\w+)/g, '[$1]')]?.estado !== 'somentePt'))('$pt: bate com o registro de caminhos por idioma', ({ pt, interno }) => {
        // O caminho em inglês de ROUTES é o nome da pasta; o em português é a URL pública.
        const rotas = ['about', 'contact', 'ethics', 'editorialStandards', 'corrections', 'groups', 'artists', 'productions', 'blog', 'foods', 'guides', 'positions', 'trending', 'agencies', 'companies', 'fandoms', 'calendar', 'quiz', 'search', 'birthdays', 'artist', 'production', 'fandom', 'position', 'group', 'agency', 'company', 'food', 'guide', 'post', 'quizCategory', 'home', 'companyGroup', 'login', 'signup', 'cultura101', 'profile', 'myLists', 'dashboard', 'achievements', 'privacy', 'terms', 'loja'] as const
        // Rotas com parâmetro: `/artists/:slug` vira `/artists/X` dos dois lados antes de comparar.
        // O nome do parâmetro pode diferir entre ROUTES e o registro (quiz: categoria/category); passamos os dois.
        const params = Object.fromEntries([...pt.matchAll(/:(\w+)/g), ...interno.matchAll(/:(\w+)/g), ...['categoria', 'category'].map((n) => [0, n])].map((m) => [m[1], 'X']))
        const esperado = (pt === '/' ? pt : `/pt${pt}`).replace(/:(\w+)/g, 'X')
        const achada = rotas.find((r) => {
            try { return hrefSolto(r, params, 'pt') === esperado } catch { return false }
        })
        expect(achada, `${pt} não está em ROUTES`).toBeDefined()
        expect(hrefSolto(achada!, params, 'en')).toBe(`/en${interno}`.replace(/:(\w+)/g, 'X'))
    })

    it.each(ROTAS_MIGRADAS.filter((r) => r.filtrado))('$pt: a variante filtrado existe e serve o português', ({ interno }) => {
        const emIntl = pagina('[locale]', `${interno}/filtrado`)
        expect(existsSync(emIntl), `falta ${emIntl}`).toBe(true)
        expect(servePt(readFileSync(emIntl, 'utf8'))).toBe(true)
    })

    it('gera um rewrite simples por rota, para /pt/<pasta>', () => {
        const simples = rewritesDasRotasMigradas().filter((r) => !('has' in r))
        expect(simples).toContainEqual({ source: '/', destination: '/pt' })
        expect(simples).toContainEqual({ source: '/pt/contato', destination: '/pt/contact' })
        // Quem tem o mesmo nome em português e na pasta não precisa de rewrite.
        expect(simples.filter((r) => r.source === r.destination)).toEqual([])
    })

    it('os desvios por query vêm ANTES dos rewrites simples (o primeiro que casa vale)', () => {
        const todos = rewritesDasRotasMigradas()
        const ultimoDesvio = todos.map((r) => 'has' in r).lastIndexOf(true)
        const primeiroSimples = todos.findIndex((r) => !('has' in r))
        expect(ultimoDesvio).toBeGreaterThanOrEqual(0)
        expect(ultimoDesvio).toBeLessThan(primeiroSimples)
    })

    it('rotas fixas vêm antes das com parâmetro (/artists/birthdays antes de /artists/:slug)', () => {
        const simples = rewritesDasRotasMigradas().filter((r) => !('has' in r)).map((r) => r.source)
        expect(simples.indexOf('/pt/empresas/grupo/:slug')).toBeGreaterThanOrEqual(0)
        expect(simples.indexOf('/pt/empresas/grupo/:slug')).toBeLessThan(simples.indexOf('/pt/empresas/:slug'))
        const primeiraDinamica = simples.findIndex((x) => x.includes(':'))
        expect(simples.slice(primeiraDinamica).every((x) => x.includes(':'))).toBe(true)
    })

    it('/groups desvia por query nos dois idiomas, para o filtrado do idioma certo', () => {
        const todos = rewritesDasRotasMigradas()
        expect(todos).toContainEqual({ source: '/pt/groups', has: [{ type: 'query', key: 'type' }], destination: '/pt/groups/filtrado' })
        expect(todos).toContainEqual({ source: '/en/groups', has: [{ type: 'query', key: 'page' }], destination: '/en/groups/filtrado' })
        // A listagem é a mesma nos dois idiomas, então os filtros também desviam o inglês.
        expect(todos).toContainEqual({ source: '/en/groups', has: [{ type: 'query', key: 'type' }], destination: '/en/groups/filtrado' })
    })
})
