import { getMapaDeGuias } from '@/lib/guias/i18n'
import { fichasDoGuia } from '@/lib/guias/fichas-do-guia'
import { urlPublica } from '@/lib/i18n/url-publica'
import { destinoEmPt } from '@/lib/i18n/endereco-pt.mjs'
import { listarEspeciais } from '@/lib/movimento/receitas'
import { SITE_URL } from '@/lib/constants/site'
import { buildParams, wpFetchWithTotal } from '@/lib/wordpress/client'
import { WP_CACHE_TAGS } from '@/lib/wordpress/cache'
import { getAllFandoms } from '@/lib/wordpress/fandoms'
import { href, type RouteName } from '@/lib/i18n/routes'
import { hreflangDe } from '@/lib/i18n/alternates'
import { indexableLocales } from '@/lib/i18n/entity-translation'
import { buildPostAlternates } from '@/lib/blog/translations'
import { ACTIVE_LOCALES, DEFAULT_LOCALE, isActiveLocale, type Locale } from '@/lib/i18n/config'
import { SHARDS_TRADUZIVEIS, caminhoDaFicha, caminhoDaListagem, tipoDoShard } from '@/lib/i18n/entidades-traduziveis'

const SITEMAP_SHARDS = [
    'pages',
    'productions',
    'artists',
    'groups',
    'fandoms',
    'agencies',
    'foods',
    'companies',
    'posts',
] as const

export type SitemapShard = (typeof SITEMAP_SHARDS)[number]
type SitemapEntry = { loc: string; lastmod?: string; alternates?: Record<string, string> }
type WPEntry = { slug: string; date?: string; modified?: string; translations?: Record<string, { stale?: boolean; translated_at?: string } | null> | null }

/**
 * Shards com versão em outros idiomas — docs/I18N-ARQUITETURA.md (D7). O
 * arquivo é `<shard>-<locale>.xml` e só lista fichas com tradução publicada.
 */
const LOCALIZED_SHARDS = SHARDS_TRADUZIVEIS
/** Posts traduzidos (D5-a) têm modelo próprio (um post por idioma) e só entram no índice quando existe algum. */
const POSTS_SHARD = 'posts'
type LocalizedShard = (typeof LOCALIZED_SHARDS)[number] | typeof POSTS_SHARD

function localizedSitemapLocales(): Locale[] {
    return ACTIVE_LOCALES.filter((locale) => locale !== DEFAULT_LOCALE)
}

const COLLECTIONS: Partial<Record<SitemapShard, {
    restBase: string
    publicBase: string
    tag: string
}>> = {
    productions: { restBase: 'production', publicBase: 'productions', tag: WP_CACHE_TAGS.productions },
    artists: { restBase: 'artist', publicBase: 'artists', tag: WP_CACHE_TAGS.artists },
    groups: { restBase: 'group', publicBase: 'groups', tag: WP_CACHE_TAGS.groups },
    agencies: { restBase: 'agency', publicBase: 'agencies', tag: WP_CACHE_TAGS.agencies },
    foods: { restBase: 'food', publicBase: 'comidas', tag: WP_CACHE_TAGS.foods },
    companies: { restBase: 'company', publicBase: 'empresas', tag: WP_CACHE_TAGS.companies },
    posts: { restBase: 'posts', publicBase: 'blog', tag: WP_CACHE_TAGS.posts },
}

const STATIC_PAGES = [
    '', 'productions', 'artists', 'groups', 'groups/boy-groups',
    'groups/girl-groups', 'groups/grupos-mistos', 'groups/solos',
    'agencies', 'fandoms', 'blog', 'guias', 'quiz',
    'quiz/k-pop', 'quiz/k-drama', 'quiz/cultura', 'quiz/historia',
    'about', 'contato', 'privacidade', 'termos',
    'comidas', 'empresas', 'loja', 'calendario', 'trending', 'positions',
    'cultura-coreana-101', 'editorial-standards', 'ethics', 'corrections',
]

export function isSitemapShard(value: string): value is SitemapShard {
    return (SITEMAP_SHARDS as readonly string[]).includes(value)
}

/** `artists-en` → `{ shard: 'artists', locale: 'en' }`; só idiomas ativos. */
export function resolveLocalizedShard(value: string): { shard: LocalizedShard; locale: Locale } | null {
    const match = value.match(/^([a-z]+)-([a-z]{2})$/)
    if (!match) return null
    const [, shard, locale] = match
    if (shard !== POSTS_SHARD && !(LOCALIZED_SHARDS as readonly string[]).includes(shard)) return null
    if (locale === DEFAULT_LOCALE || !isActiveLocale(locale)) return null
    return { shard: shard as LocalizedShard, locale }
}

export function resolveSitemapShard(value: string): SitemapShard | null {
    if (isSitemapShard(value)) return value
    if (value === 'agencys') return 'agencies'
    if (value === 'companys') return 'companies'
    return null
}

function escapeXml(value: string) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;')
}

function normalizedLastmod(entry: { date?: string; modified?: string }) {
    const value = entry.modified || entry.date
    return value ? value.slice(0, 10) : undefined
}

/**
 * `lastmod` da versão traduzida de uma ficha. Gravar tradução não muda o `modified` do post, que é a data do
 * português: sem a data da tradução o Google não sabe que a página no idioma mudou e demora a revisitá-la.
 * Vale a mais recente das duas.
 */
export function lastmodNoIdioma(entry: Omit<WPEntry, 'slug'>, locale: Locale): string | undefined {
    const doPost = normalizedLastmod(entry)
    const daTraducao = entry.translations?.[locale]?.translated_at?.slice(0, 10)
    if (!daTraducao || !/^\d{4}-\d{2}-\d{2}$/.test(daTraducao)) return doPost
    return !doPost || daTraducao > doPost ? daTraducao : doPost
}

/**
 * Conjunto completo de hreflang da ficha: português + todo idioma com tradução publicada e em dia,
 * igual ao da página (lib/i18n/alternates.ts). Cada URL do grupo repete o mesmo conjunto, como o Google exige.
 * Sem nenhuma tradução, devolve undefined (a URL sai sem alternates).
 */
export function alternatesDaFicha(tipo: NonNullable<ReturnType<typeof tipoDoShard>>, entry: WPEntry): Record<string, string> | undefined {
    // Mesma regra da página: publicada, em dia, idioma ativo e, em artista, não `noindex` por ficha fina.
    const idiomas = indexableLocales(entry, tipo)
    if (idiomas.length < 2) return undefined
    return hreflangDe(idiomas, (locale) => `${SITE_URL}${caminhoDaFicha(tipo, entry.slug, locale)}`)
}

async function fetchCollection(shard: SitemapShard, locale?: Locale): Promise<SitemapEntry[]> {
    const collection = COLLECTIONS[shard]
    if (!collection) return []
    const fetchPage = (page: number) => wpFetchWithTotal<WPEntry>(
            `/wp/v2/${collection.restBase}${buildParams({
                page,
                per_page: 100,
                status: 'publish',
                _fields: locale || tipoDoShard(shard) || shard === POSTS_SHARD ? 'slug,date,modified,translations' : 'slug,date,modified',
                orderby: 'modified',
                order: 'desc',
            })}`,
            { revalidate: 300, tags: [collection.tag] },
        )
    const first = await fetchPage(1)
    // Vazio só é falha no idioma do conteúdo; num idioma novo ainda não há ficha traduzida daquele tipo.
    if (!locale && (first.total === 0 || first.items.length === 0)) throw new Error(`Sitemap ${shard} retornou vazio`)
    if (first.items.length === 0) return []
    if (first.total > 50_000) throw new Error(`Sitemap ${shard} excede 50 mil URLs`)

    const entries = [...first.items]
    const concurrency = 4
    for (let page = 2; page <= first.totalPages; page += concurrency) {
        const pages = Array.from(
            { length: Math.min(concurrency, first.totalPages - page + 1) },
            (_, index) => page + index,
        )
        const results = await Promise.all(pages.map(fetchPage))
        results.forEach((result) => entries.push(...result.items))
    }
    if (entries.length !== first.total) {
        throw new Error(`Sitemap ${shard} incompleto: ${entries.length}/${first.total}`)
    }

    if (!locale) {
        return entries.map((entry) => {
            const caminho = `/${collection.publicBase}/${entry.slug}`
            const loc = `${SITE_URL}${destinoEmPt(caminho) ?? caminho}`
            if (shard === POSTS_SHARD) {
                // Em posts o `translations` da REST é { idioma: slug }, não { idioma: { stale } }.
                const { languages } = buildPostAlternates(entry.translations as unknown as Record<string, string> | null, DEFAULT_LOCALE, entry.slug)
                return { loc, lastmod: normalizedLastmod(entry), ...(languages ? { alternates: languages } : {}) }
            }
            const tipo = tipoDoShard(shard)
            const alternates = tipo ? alternatesDaFicha(tipo, entry) : undefined
            return { loc, lastmod: normalizedLastmod(entry), ...(alternates ? { alternates } : {}) }
        })
    }

    // Sem tradução publicada (ou com ficha fina, que a página marca `noindex`) a ficha fica fora do sitemap.
    // O caminho em outro idioma vem do registro de rotas: `/comidas/x` no português é `/en/foods/x` no inglês.
    const tipo = tipoDoShard(shard)!
    return entries
        .filter((entry) => indexableLocales(entry, tipo).includes(locale))
        .map((entry) => {
            const localized = `${SITE_URL}${caminhoDaFicha(tipo, entry.slug, locale)}`
            return { loc: localized, lastmod: lastmodNoIdioma(entry, locale), alternates: alternatesDaFicha(tipo, entry) }
        })
}

/**
 * Páginas fixas e as versões que a própria página declara no HTML (hreflang). O sitemap repete o mesmo conjunto:
 * todos os idiomas ativos nas páginas com rota registrada; o quiz por categoria só existe em pt/en/ja; as demais
 * (loja, trending, positions, privacidade, termos, subpáginas de grupos) não declaram versões e ficam sem alternates.
 */
const PAGINAS_COM_VERSOES: Record<string, RouteName> = {
    '': 'home', productions: 'productions', artists: 'artists', groups: 'groups', agencies: 'agencies',
    fandoms: 'fandoms', blog: 'blog', quiz: 'quiz', about: 'about', contato: 'contact',
    comidas: 'foods', empresas: 'companies', calendario: 'calendar', 'cultura-coreana-101': 'cultura101',
    'editorial-standards': 'editorialStandards', ethics: 'ethics', corrections: 'corrections',
}
const CATEGORIAS_DO_QUIZ = ['k-pop', 'k-drama', 'cultura', 'historia']
const IDIOMAS_DO_QUIZ_POR_CATEGORIA: readonly Locale[] = ['pt', 'en', 'ja']

export function alternatesDaPaginaFixa(path: string): Record<string, string> | undefined {
    const urlDe = (route: RouteName, params?: Record<string, string>) => (locale: Locale) =>
        `${SITE_URL}${(href as (r: RouteName, p?: Record<string, string>, l?: Locale) => string)(route, params, locale)}`.replace(/\/$/, '')
    const rota = PAGINAS_COM_VERSOES[path]
    if (rota) return hreflangDe(ACTIVE_LOCALES, urlDe(rota))
    const categoria = path.match(/^quiz\/([^/]+)$/)?.[1]
    if (categoria && CATEGORIAS_DO_QUIZ.includes(categoria)) {
        return hreflangDe(ACTIVE_LOCALES.filter((l) => IDIOMAS_DO_QUIZ_POR_CATEGORIA.includes(l)), urlDe('quizCategory', { categoria, category: categoria }))
    }
    return undefined
}

/** Filtra por um teste assíncrono, no máximo `limite` ao mesmo tempo (o WordPress não aguenta rajada: ver build-derruba-wp). */
async function filtrarEmLotes<T>(itens: T[], limite: number, passa: (item: T) => Promise<boolean>): Promise<T[]> {
    const resultado: T[] = []
    for (let i = 0; i < itens.length; i += limite) {
        const lote = itens.slice(i, i + limite)
        const ok = await Promise.all(lote.map(passa))
        lote.forEach((item, j) => { if (ok[j]) resultado.push(item) })
    }
    return resultado
}

async function fetchPages(): Promise<SitemapEntry[]> {
    const [guias, especiais] = await Promise.all([getMapaDeGuias(), listarEspeciais()])
    const hubs = guias.hubs
    // Só guia com tradução em dia: a desatualizada mostra o português e fica fora do índice.
    const candidatos = localizedSitemapLocales().flatMap((locale) =>
        guias.traduzidos(locale).map((slugPt) => ({ slugPt, locale })),
    )
    // E com ao menos uma ficha traduzida: sem ela a página é noindex (components/guias/LocalizedGuide.tsx) e não pode estar no sitemap.
    const indexaveis = await filtrarEmLotes(candidatos, 4, async ({ slugPt, locale }) => {
        const original = hubs.find((h) => h.slug === slugPt)
        const hub = original && guias.localizar(original, locale)
        if (!hub) return false
        try {
            return (await fichasDoGuia(hub, locale)).produtos.length > 0
        } catch {
            return true // sem resposta do WordPress, mantém: tirar do sitemap por falha seria pior que listar
        }
    })
    const guiasTraduzidos = indexaveis.map(({ slugPt, locale }) => ({
        loc: `${SITE_URL}${href('guide', { slug: guias.slugPublico(slugPt, locale)! }, locale)}`,
        alternates: guias.alternativas(slugPt),
    }))
    return [
        ...STATIC_PAGES.map((path) => {
            const alternates = path === 'guias' ? guias.alternativasDoIndice() : alternatesDaPaginaFixa(path)
            return { loc: path ? `${SITE_URL}${destinoEmPt(`/${path}`) ?? `/${path}`}` : SITE_URL, ...(alternates ? { alternates } : {}) }
        }),
        // Loja da Amazon em inglês: só existe em inglês (a /loja em português é outro catálogo), então sem alternates.
        { loc: urlPublica('/loja', 'en') },
        ...hubs.map((hub) => {
            const alternates = guias.alternativas(hub.slug)
            return { loc: urlPublica(`/guias/${hub.slug}`), ...(alternates ? { alternates } : {}) }
        }),
        // Guias traduzidos não têm shard próprio: entram aqui, com as versões recíprocas do guia.
        ...guiasTraduzidos,
        // Especiais por assunto são publicados sem deploy: a lista vem do índice deles.
        ...especiais.filter(e => e.tipo === 'tema').map(e => ({ loc: urlPublica(`/especiais/${e.slug}`) })),
    ]
}

type WPTranslatedPost = { slug: string; date?: string; modified?: string; translations?: Record<string, string> | null }

/** Posts publicados no idioma. Vazio é normal (nenhum artigo traduzido ainda), por isso não lança como as demais coleções. */
async function fetchTranslatedPosts(locale: Locale): Promise<SitemapEntry[]> {
    const fetchPage = (page: number) => wpFetchWithTotal<WPTranslatedPost>(
        `/wp/v2/posts${buildParams({ page, per_page: 100, status: 'publish', lang: locale, _fields: 'slug,date,modified,translations', orderby: 'modified', order: 'desc' })}`,
        { revalidate: 300, tags: [WP_CACHE_TAGS.posts] },
    )
    const first = await fetchPage(1)
    const posts = [...first.items]
    for (let page = 2; page <= first.totalPages; page++) posts.push(...(await fetchPage(page)).items)
    if (posts.length !== first.total) throw new Error(`Sitemap posts-${locale} incompleto: ${posts.length}/${first.total}`)
    return posts.map((post) => {
        const { canonical, languages } = buildPostAlternates(post.translations, locale, post.slug)
        return { loc: canonical, lastmod: normalizedLastmod(post), ...(languages ? { alternates: languages } : {}) }
    })
}

/** Idiomas que já têm ao menos um artigo traduzido publicado; o índice só lista `posts-<idioma>` para eles. */
export async function localesComPostsTraduzidos(): Promise<Locale[]> {
    const tem = await Promise.all(localizedSitemapLocales().map(async (locale) => {
        const { total } = await wpFetchWithTotal<WPTranslatedPost>(
            `/wp/v2/posts${buildParams({ per_page: 1, status: 'publish', lang: locale, _fields: 'slug' })}`,
            { revalidate: 300, tags: [WP_CACHE_TAGS.posts] },
        )
        return total > 0 ? locale : null
    }))
    return tem.filter((locale): locale is Locale => locale !== null)
}

export async function getLocalizedSitemapEntries(shard: LocalizedShard, locale: Locale): Promise<SitemapEntry[]> {
    if (shard === POSTS_SHARD) {
        const posts = await fetchTranslatedPosts(locale)
        if (posts.length === 0) return []
        const listing = `${SITE_URL}${href('blog', undefined, locale)}`
        return [{ loc: listing, alternates: hreflangDe(ACTIVE_LOCALES, (l) => `${SITE_URL}${href('blog', undefined, l)}`) }, ...posts]
    }
    const items = await fetchCollection(shard, locale)
    // A home do idioma entra no primeiro shard do idioma, para nao repetir a
    // mesma URL em varios sitemaps — mesmo que esse shard nao tenha fichas.
    const ehPrimeiro = shard === LOCALIZED_SHARDS[0]
    const idiomaTemFichas = items.length > 0 || (ehPrimeiro && (await Promise.all(
        LOCALIZED_SHARDS.slice(1).map((outro) => fetchCollection(outro, locale)),
    )).some((lista) => lista.length > 0))
    const home = ehPrimeiro && idiomaTemFichas
        ? [{ loc: `${SITE_URL}/${locale}`, alternates: hreflangDe(ACTIVE_LOCALES, (l) => (l === DEFAULT_LOCALE ? `${SITE_URL}/` : `${SITE_URL}/${l}`)) }]
        : []
    if (items.length === 0) return home
    // A listagem do idioma só existe (e só é indexável) quando há fichas.
    const tipo = tipoDoShard(shard)!
    const listing = `${SITE_URL}${caminhoDaListagem(tipo, locale)}`
    return [
        ...home,
        { loc: listing, alternates: hreflangDe(ACTIVE_LOCALES, (l) => `${SITE_URL}${caminhoDaListagem(tipo, l)}`) },
        ...items,
    ]
}

/** Fandoms não são uma coleção do WordPress: derivam do campo de torcida dos grupos, então vêm de getAllFandoms. */
async function fetchFandoms(): Promise<SitemapEntry[]> {
    const fandoms = await getAllFandoms()
    if (fandoms.length === 0) throw new Error('Sitemap fandoms retornou vazio')
    return fandoms.map((f) => ({ loc: urlPublica(`/fandoms/${f.slug}`) }))
}

export async function getSitemapEntries(shard: SitemapShard): Promise<SitemapEntry[]> {
    if (shard === 'pages') return fetchPages()
    if (shard === 'fandoms') return fetchFandoms()
    return fetchCollection(shard)
}

/** Shards por idioma que já têm ao menos uma ficha traduzida; um sitemap vazio não entra no índice. */
export async function shardsComTraducao(): Promise<Partial<Record<Locale, readonly string[]>>> {
    const pares = await Promise.all(localizedSitemapLocales().map(async (locale) => {
        const tem = await Promise.all(LOCALIZED_SHARDS.map(async (shard) => {
            const { total } = await wpFetchWithTotal<WPEntry>(
                `/wp/v2/${COLLECTIONS[shard]!.restBase}${buildParams({ per_page: 1, status: 'publish', oc_locale: locale, _fields: 'slug' })}`,
                { revalidate: 300, tags: [COLLECTIONS[shard]!.tag] },
            )
            return total > 0 ? shard : null
        }))
        const comFichas = tem.filter((shard): shard is (typeof LOCALIZED_SHARDS)[number] => shard !== null)
        // A home do idioma mora no primeiro shard (ver getLocalizedSitemapEntries): ele entra no índice
        // sempre que algum tipo tem tradução, mesmo sem ficha própria.
        const comHome = comFichas.length > 0 && comFichas[0] !== LOCALIZED_SHARDS[0] ? [LOCALIZED_SHARDS[0], ...comFichas] : comFichas
        return [locale, comHome] as const
    }))
    return Object.fromEntries(pares)
}

/**
 * Data da última alteração de cada arquivo do índice (YYYY-MM-DD), pela ficha mais recente do conjunto.
 * O Google usa o `lastmod` do índice para decidir qual arquivo reler primeiro; sem ele, relê tudo ou nada.
 * Uma consulta de 1 item por arquivo (mesma ordenação do próprio sitemap). Falha em um arquivo só o deixa sem data.
 * Pode superestimar o idioma (conta também fichas finas que ficam fora do arquivo), nunca subestima.
 */
export async function lastmodDosShards(localesComPosts: readonly Locale[] = [], shardsPorIdioma?: Partial<Record<Locale, readonly string[]>>): Promise<Record<string, string>> {
    const ultima = async (restBase: string, tag: string, extra: Record<string, string> = {}): Promise<string | undefined> => {
        try {
            const { items } = await wpFetchWithTotal<{ modified?: string; date?: string }>(
                `/wp/v2/${restBase}${buildParams({ per_page: 1, status: 'publish', _fields: 'modified,date', orderby: 'modified', order: 'desc', ...extra })}`,
                { revalidate: 300, tags: [tag] },
            )
            return items[0] ? normalizedLastmod(items[0]) : undefined
        } catch {
            return undefined
        }
    }
    const tarefas: Array<Promise<[string, string | undefined]>> = []
    for (const [shard, collection] of Object.entries(COLLECTIONS)) {
        tarefas.push(ultima(collection.restBase, collection.tag).then((d) => [shard, d]))
    }
    for (const locale of localizedSitemapLocales()) {
        for (const shard of shardsPorIdioma?.[locale] ?? LOCALIZED_SHARDS) {
            const collection = COLLECTIONS[shard as SitemapShard]
            if (collection) tarefas.push(ultima(collection.restBase, collection.tag, { oc_locale: locale }).then((d) => [`${shard}-${locale}`, d]))
        }
    }
    for (const locale of localesComPosts) {
        tarefas.push(ultima('posts', WP_CACHE_TAGS.posts, { lang: locale }).then((d) => [`${POSTS_SHARD}-${locale}`, d]))
    }
    const pares = await Promise.all(tarefas)
    return Object.fromEntries(pares.filter((par): par is [string, string] => typeof par[1] === 'string'))
}

export function buildSitemapIndex(localesComPosts: readonly Locale[] = [], shardsPorIdioma?: Partial<Record<Locale, readonly string[]>>, lastmods: Record<string, string> = {}) {
    const localized = localizedSitemapLocales().flatMap((locale) => (shardsPorIdioma?.[locale] ?? LOCALIZED_SHARDS).map((shard) => `${shard}-${locale}`))
    const posts = localesComPosts.map((locale) => `${POSTS_SHARD}-${locale}`)
    const entries = [...SITEMAP_SHARDS, ...localized, ...posts]
        .map((shard) => `  <sitemap><loc>${SITE_URL}/sitemaps/${shard}.xml</loc>${lastmods[shard] ? `<lastmod>${lastmods[shard]}</lastmod>` : ''}</sitemap>`)
        .join('\n')
    return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>\n`
}

export function buildUrlSet(entries: SitemapEntry[]) {
    const unique = new Set(entries.map((entry) => entry.loc))
    if (unique.size !== entries.length) throw new Error('Sitemap contém URLs duplicadas')
    const urls = entries.map((entry) => {
        const lastmod = entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''
        const alternates = Object.entries(entry.alternates ?? {})
            .map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${escapeXml(lang)}" href="${escapeXml(href)}"/>`)
            .join('')
        return `  <url><loc>${escapeXml(entry.loc)}</loc>${lastmod}${alternates}</url>`
    }).join('\n')
    const xhtml = entries.some((entry) => entry.alternates) ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ''
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${xhtml}>\n${urls}\n</urlset>\n`
}

/**
 * 1h na borda e 24h de "velho aceitável" (era 5 min e 1h).
 *
 * Gerar um sitemap frio leva de 5 a 6s (produções 6,5s, artistas 5,3s, medido em
 * 2026-09-23). Com 5 min de cache e 1h de tolerância, o Googlebot que voltava
 * depois de uma hora pagava esse custo inteiro — e sitemap lento é sitemap que o
 * robô rastreia menos. A defasagem custa pouco: página nova chega ao Google pelo
 * IndexNow, não pelo sitemap; o sitemap é a rede de segurança.
 */
const CACHE_SITEMAP = 'public, s-maxage=3600, stale-while-revalidate=86400'

export function sitemapResponse(xml: string) {
    return new Response(xml, {
        headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': CACHE_SITEMAP,
        },
    })
}
