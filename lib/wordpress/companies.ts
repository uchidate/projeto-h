import { wpBuscarOpcional, wpFetchWithTotal, buildParams, wpFetchPorSlug } from './client'
import { buscarEmLotes } from './em-lotes'
import { getWPItemTag, WP_CACHE_TAGS } from './cache'
import { stripHtml, slugify } from '@/lib/utils'
import type { WPCompany, CompanyIndustry } from './types'

export type CompaniesQuery = {
    page?: number
    perPage?: number
    search?: string
    orderby?: 'date' | 'title' | 'modified' | 'trending_score'
    order?: 'desc' | 'asc'
    slug?: string
    industry?: CompanyIndustry
    chaebol?: boolean
    letter?: string    /** Só itens com tradução publicada neste idioma (REST `oc_locale`); traz `translations`. */
    locale?: string
}

export async function getCompanies(query: CompaniesQuery = {}) {
    const {
        page = 1, perPage = 24, search, orderby = 'date', order = 'desc',
        slug, industry, chaebol, letter, locale,
    } = query

    const params: Record<string, string | number | boolean | undefined> = {
        page, per_page: perPage, orderby, order, status: 'publish',
        _fields: locale ? 'id,slug,title,excerpt,date,featured_image_url,acf,translations' : 'id,slug,title,excerpt,date,featured_image_url,acf',
        oc_locale: locale,
        slug: slug ?? undefined,
        search: search ?? undefined,
        oc_industry: industry ?? undefined,
        oc_chaebol: chaebol ? 'true' : undefined,
        oc_letter: letter ?? undefined,
    }

    return wpFetchWithTotal<WPCompany>(`/wp/v2/company${buildParams(params)}`, {
        revalidate: 1800,
        tags: [WP_CACHE_TAGS.companies],
    })
}

export async function getCompanyBySlug(slug: string): Promise<WPCompany | null> {
    // wpFetchPorSlug e nao wpFetch: `[]` de um wpFetch com falha e
    // indistinguivel de "nao existe", e o notFound() da pagina transformava
    // um soluço do WordPress em 404 permanente aos olhos do Google.
    return wpFetchPorSlug<WPCompany>(
        `/wp/v2/company${buildParams({ slug, status: 'publish', _embed: true })}`,
        { revalidate: 21600, tags: [getWPItemTag('company', slug)] },
    )
}

export async function getCompaniesByIds(ids: number[]): Promise<WPCompany[]> {
    if (!ids.length) return []
    try {
        return await buscarEmLotes(ids, lote => wpBuscarOpcional<WPCompany[]>(
            `/wp/v2/company${buildParams({
                include: lote.join(','),
                per_page: lote.length,
                status: 'publish',
                _fields: 'id,slug,title,featured_image_url,acf',
                orderby: 'include',
            })}`,
            { revalidate: 1800, tags: [WP_CACHE_TAGS.companies] },
        ))
    } catch { return [] }
}

/**
 * `chaebol_group` é texto livre (ex: "Samsung Group"), não uma relação ACF —
 * busca por título pra achar se o grupo também tem ficha própria no acervo.
 * Falha silenciosa: sem ficha do grupo, o nome só aparece sem link.
 */
export async function findCompanyByName(name: string): Promise<{ slug: string; name: string } | null> {
    try {
        const { items } = await getCompanies({ search: name, perPage: 5 })
        const match = items.find(c => stripHtml(c.title.rendered).toLowerCase() === name.toLowerCase())
        return match ? { slug: match.slug, name: stripHtml(match.title.rendered) } : null
    } catch { return null }
}

/**
 * O acervo inteiro de empresas, para filtrar `chaebol_group` (texto livre, sem
 * taxonomia nem query param na REST API) no cliente. Percorre todas as páginas:
 * parando na primeira, com 118 fichas, Samsung Electronics e Hyundai Motor
 * sumiam do grupo e `/empresas/grupo/hyundai-group` respondia 404.
 */
export async function getAllCompaniesRaw(): Promise<WPCompany[]> {
    try {
        const primeira = await getCompanies({ perPage: 100 })
        const todas = [...primeira.items]
        for (let page = 2; page <= primeira.totalPages; page++) {
            todas.push(...(await getCompanies({ perPage: 100, page })).items)
        }
        return todas
    } catch { return [] }
}

/** Quantas empresas do acervo têm esse `chaebol_group` — pra decidir se vale linkar o hub `/empresas/grupo/{slug}`. */
export async function countCompaniesInChaebolGroup(groupName: string): Promise<number> {
    const all = await getAllCompaniesRaw()
    return all.filter(c => c.acf?.chaebol_group?.trim().toLowerCase() === groupName.trim().toLowerCase()).length
}

export async function getCompaniesByChaebolGroup(groupSlug: string): Promise<{ groupName: string; companies: WPCompany[] } | null> {
    const all = await getAllCompaniesRaw()
    const match = all.find(c => c.acf?.chaebol_group && slugify(c.acf.chaebol_group) === groupSlug)
    if (!match?.acf?.chaebol_group) return null
    const groupName = match.acf.chaebol_group
    const companies = all.filter(c => c.acf?.chaebol_group?.trim().toLowerCase() === groupName.trim().toLowerCase())
    return { groupName, companies }
}

/**
 * Mesmo grupo primeiro (ex: na ficha da Samsung Electronics, mostrar Samsung
 * C&T antes de uma empresa de tech qualquer) — `chaebol_group` não tem filtro
 * na REST API, então busca um pool maior sem filtro de setor e compara no
 * cliente. Completa com o pool por setor quando o grupo não dá os `perPage`.
 */
export async function getRelatedCompanies(excludeId: number, industry?: CompanyIndustry, perPage = 6, chaebolGroup?: string | null): Promise<WPCompany[]> {
    try {
        // A própria ficha sai da lista AQUI e não na URL: `exclude=<id>` dava a cada ficha uma consulta e um cache próprios,
        // quando a lista é a mesma para todas da mesma indústria. Sem o id a URL é compartilhada; pede-se 1 item a mais.
        const semAFicha = (itens: WPCompany[]) => itens.filter(c => c.id !== excludeId)
        const [poolBruto, groupPoolBruto] = await Promise.all([
            wpBuscarOpcional<WPCompany[]>(
                `/wp/v2/company${buildParams({
                    per_page: 25, status: 'publish',
                    _fields: 'id,slug,title,featured_image_url,acf',
                    orderby: 'date', order: 'desc',
                    oc_industry: industry ?? undefined,
                })}`,
                { revalidate: 1800, tags: [WP_CACHE_TAGS.companies] },
            ),
            chaebolGroup
                ? wpBuscarOpcional<WPCompany[]>(
                    `/wp/v2/company${buildParams({
                        per_page: 51, status: 'publish',
                        _fields: 'id,slug,title,featured_image_url,acf',
                        orderby: 'date', order: 'desc',
                    })}`,
                    { revalidate: 1800, tags: [WP_CACHE_TAGS.companies] },
                )
                : Promise.resolve([]),
        ])
        const pool = semAFicha(poolBruto).slice(0, 24)
        const groupPool = semAFicha(groupPoolBruto).slice(0, 50)
        const sameGroup = chaebolGroup
            ? groupPool.filter(c => c.acf?.chaebol_group?.trim().toLowerCase() === chaebolGroup.trim().toLowerCase())
            : []
        const seed = excludeId % (pool.length || 1)
        const resto = [...pool.slice(seed), ...pool.slice(0, seed)].filter(c => !sameGroup.some(g => g.id === c.id))
        return [...sameGroup, ...resto].slice(0, perPage)
    } catch { return [] }
}

export const COMPANY_INDUSTRY_LABELS: Record<string, string> = {
    tech:          'Tecnologia',
    semiconductor: 'Semicondutores',
    automotive:    'Automotivo',
    entertainment: 'Entretenimento',
    beauty:        'Beleza (K-Beauty)',
    finance:       'Finanças',
    retail:        'Varejo',
    food_beverage: 'Alimentos & Bebidas',
    gaming:        'Games',
    telecom:       'Telecomunicações',
    media:         'Mídia',
    pharma:        'Farmacêutico',
    construction:  'Construção',
    shipbuilding:  'Naval',
    chemical:      'Química',
    fashion:       'Moda',
    ecommerce:     'E-commerce',
}

export const COMPANY_INDUSTRY_EMOJI: Record<string, string> = {
    tech:          '💻',
    semiconductor: '🔬',
    automotive:    '🚗',
    entertainment: '🎤',
    beauty:        '💄',
    finance:       '🏦',
    retail:        '🛒',
    food_beverage: '🍜',
    gaming:        '🎮',
    telecom:       '📡',
    media:         '📺',
    pharma:        '💊',
    construction:  '🏗️',
    shipbuilding:  '🚢',
    chemical:      '⚗️',
    fashion:       '👗',
    ecommerce:     '📦',
}

/**
 * Setores que o WordPress grava com outro nome do que o código conhece.
 *
 * Medido em 2026-09-23: 3 das 67 empresas (Supernal e Boston Dynamics com
 * `technology`, Netflix Korea com `streaming`) saíam no título da página como
 * "Boston Dynamics — undefined | HallyuHub": o mapa de rótulos é
 * `Record<string, string>`, então o TypeScript não acusa chave faltando, e a
 * interpolação transformou o `undefined` em texto que o Google exibe.
 *
 * Sinônimo, e não chave nova em COMPANY_INDUSTRY_LABELS: as chaves dele viram
 * abas de filtro na listagem, e uma aba para uma empresa só não é o objetivo.
 */
const SETOR_SINONIMO: Record<string, string> = {
    technology: 'tech',
    streaming: 'media',
}

export function setorNormalizado(industry?: string | null): string | null {
    if (!industry) return null
    return SETOR_SINONIMO[industry] ?? industry
}

/** Rótulo do setor, ou null se desconhecido — quem chama decide o fallback. */
export function rotuloDoSetor(industry?: string | null): string | null {
    const setor = setorNormalizado(industry)
    return setor ? (COMPANY_INDUSTRY_LABELS[setor] ?? null) : null
}

export function emojiDoSetor(industry?: string | null): string {
    const setor = setorNormalizado(industry)
    return (setor && COMPANY_INDUSTRY_EMOJI[setor]) || '🏢'
}
