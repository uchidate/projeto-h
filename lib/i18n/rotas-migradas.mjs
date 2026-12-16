/**
 * Rotas já migradas para a árvore única (`app/[locale]`): o português continua SEM prefixo na URL
 * pública e é servido internamente como `/pt/...` por um rewrite gerado desta lista (next.config.mjs).
 *
 * Fonte única da migração (plano de i18n em árvore única):
 * - `pt`: caminho público em português, como em `ROUTES` (lib/i18n/routes.ts);
 * - `interno`: caminho da pasta em `app/[locale]`, que é o caminho em inglês de `ROUTES`.
 * - `filtrado` (listagens): chaves de query por idioma que desviam para `<interno>/filtrado`. Sem filtro a página é
 *   estática (ISR); ler `searchParams` na mesma página a tornaria dinâmica (`no-store`) nos dois idiomas.
 *
 * `rotas-migradas.test.ts` confere cada entrada contra `ROUTES`, contra os arquivos (a página existe em
 * `app/[locale]` e declara `servePt: true`), e o proxy 404 em `/pt/...` segue valendo.
 * Mover uma rota = acrescentar uma linha aqui, `servePt: true` na página.
 *
 * É `.mjs` porque `next.config.mjs` lê o arquivo direto, sem passar pelo TypeScript.
 */
import { LOCALES, DEFAULT_LOCALE } from './idiomas.mjs'
export const ROTAS_MIGRADAS = [
    // Home: interno vazio, para que `/` -> `/pt` e `/en` + interno = `/en`.
    { pt: '/', interno: '' },
    { pt: '/about', interno: '/about' },
    { pt: '/contato', interno: '/contact' },
    { pt: '/entrar', interno: '/sign-in' },
    { pt: '/cadastro', interno: '/sign-up' },
    { pt: '/perfil', interno: '/profile' },
    { pt: '/minhas-listas', interno: '/my-lists' },
    { pt: '/privacidade', interno: '/privacy' },
    { pt: '/termos', interno: '/terms' },
    { pt: '/cultura-coreana-101', interno: '/korean-culture-101' },
    { pt: '/ethics', interno: '/ethics' },
    { pt: '/editorial-standards', interno: '/editorial-standards' },
    { pt: '/corrections', interno: '/corrections' },
    {
        pt: '/groups', interno: '/groups',
        filtrado: { pt: ['search', 'page', 'type', 'active', 'letter', 'generation', 'order'], en: ['search', 'page', 'type', 'active', 'letter', 'generation', 'order'] },
    },
    {
        pt: '/artists', interno: '/artists',
        filtrado: { pt: ['search', 'page', 'role', 'affiliation', 'letter', 'sortBy', 'group'], en: ['search', 'page', 'role', 'affiliation', 'letter', 'sortBy', 'group'] },
    },
    {
        pt: '/productions', interno: '/productions',
        filtrado: { pt: ['genre', 'platform', 'type', 'order', 'page', 'search'], en: ['genre', 'platform', 'type', 'order', 'page', 'search'] },
    },
    {
        pt: '/blog', interno: '/blog',
        filtrado: { pt: ['category', 'tag', 'page', 'search', 'order', 'tipo'], en: ['category', 'tag', 'page', 'search', 'tipo'] },
    },
    {
        pt: '/comidas', interno: '/foods',
        filtrado: { pt: ['search', 'page', 'category', 'vegetarian', 'occasion', 'season', 'maxSpicy', 'region'], en: ['search', 'page', 'category', 'vegetarian', 'occasion', 'season', 'maxSpicy', 'region'] },
    },
    {
        pt: '/guias', interno: '/guides',
        filtrado: { pt: ['kind'], en: ['kind'] },
    },
    { pt: '/positions', interno: '/positions' },
    { pt: '/trending', interno: '/trending' },
    { pt: '/agencies', interno: '/agencies' },
    { pt: '/empresas', interno: '/companies' },
    { pt: '/fandoms', interno: '/fandoms' },
    { pt: '/calendario', interno: '/calendar' },
    { pt: '/quiz', interno: '/quiz' },
    { pt: '/search', interno: '/search' },
    { pt: '/artists/birthdays', interno: '/artists/birthdays' },
    { pt: '/artists/:slug', interno: '/artists/:slug' },
    { pt: '/artists/:slug/movimento', interno: '/artists/:slug/movimento' },
    { pt: '/productions/:slug', interno: '/productions/:slug' },
    { pt: '/fandoms/:slug', interno: '/fandoms/:slug' },
    { pt: '/positions/:position', interno: '/positions/:position' },
    { pt: '/groups/:slug', interno: '/groups/:slug' },
    { pt: '/groups/:slug/movimento', interno: '/groups/:slug/movimento' },
    { pt: '/especiais/:slug', interno: '/especiais/:slug' },
    { pt: '/agencies/:slug', interno: '/agencies/:slug' },
    { pt: '/empresas/grupo/:slug', interno: '/companies/group/:slug' },
    { pt: '/empresas/:slug', interno: '/companies/:slug' },
    { pt: '/comidas/:slug', interno: '/foods/:slug' },
    { pt: '/loja', interno: '/loja', filtrado: { pt: ['categoria', 'loja', 'busca', 'ofertas', 'queda', 'ordem'], en: [] } },
    { pt: '/merch', interno: '/merch' },
    { pt: '/conquistas', interno: '/achievements' },
    { pt: '/dashboard', interno: '/dashboard' },
    { pt: '/loja/artista/:slug', interno: '/loja/artista/:slug' },
    { pt: '/loja/comida/:slug', interno: '/loja/comida/:slug' },
    { pt: '/loja/empresa/:slug', interno: '/loja/empresa/:slug' },
    { pt: '/loja/grupo/:slug', interno: '/loja/grupo/:slug' },
    {
        pt: '/guias/:slug', interno: '/guides/:slug',
        filtrado: { pt: ['page', 'genre', 'platform', 'network', 'type', 'year'], en: [] },
    },
    { pt: '/blog/:slug', interno: '/blog/:slug' },
    { pt: '/quiz/:category', interno: '/quiz/:category' },
]

/**
 * Rewrites do Next, em `beforeFiles` (vencem qualquer página do sistema de arquivos).
 *
 * A ORDEM importa: o primeiro que casa vale. Por isso os desvios por query (`/groups?page=2` ->
 * `/pt/groups/filtrado`) vêm antes dos simples (`/groups` -> `/pt/groups`), que casariam com qualquer query.
 */
export function rewritesDasRotasMigradas() {
    const desvios = ROTAS_MIGRADAS.flatMap(({ pt, interno, filtrado }) => {
        if (!filtrado) return []
        // Todo idioma além do padrão herda as chaves do inglês, salvo lista própria em `filtrado`.
        const alvos = LOCALES.map((idioma) => idioma === DEFAULT_LOCALE
            ? { idioma, chaves: filtrado[idioma] ?? [], origem: `/${DEFAULT_LOCALE}${pt}`, prefixo: `/${DEFAULT_LOCALE}` }
            : { idioma, chaves: filtrado[idioma] ?? filtrado.en ?? [], origem: `/${idioma}${interno}`, prefixo: `/${idioma}` })
        return alvos.flatMap(({ chaves, origem, prefixo }) =>
            chaves.map((key) => ({
                source: origem,
                has: [{ type: 'query', key }],
                destination: `${prefixo}${interno}/filtrado`,
            })),
        )
    })
    // O português sai sem prefixo; o inglês já vive em `/en/...` e não precisa de rewrite simples.
    // Rotas fixas antes das com parâmetro: `/artists/birthdays` tem de casar antes de `/artists/:slug`.
    const emOrdem = [...ROTAS_MIGRADAS].sort((a, b) => Number(a.pt.includes(':')) - Number(b.pt.includes(':')))
    // Só entra quem tem nome público diferente da pasta (`/pt/entrar` -> `/pt/sign-in`); a home é `/` -> `/pt`.
    const simples = emOrdem
        .map(({ pt, interno }) => ({ source: pt === '/' ? '/' : `/pt${pt}`, destination: `/pt${interno}` }))
        .filter(({ source, destination }) => source !== destination)
    return [...desvios, ...simples]
}
