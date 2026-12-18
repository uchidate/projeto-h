import { wpBuscarOpcional, wpFetchWithTotal, buildParams, wpFetchPorSlug } from './client'
import { buscarEmLotes } from './em-lotes'
import { getWPItemTag, WP_CACHE_TAGS } from './cache'
import type { WPFood, FoodCategory } from './types'

export type FoodsQuery = {
    page?: number
    perPage?: number
    search?: string
    orderby?: 'date' | 'title' | 'modified' | 'trending_score'
    order?: 'desc' | 'asc'
    slug?: string
    category?: FoodCategory
    letter?: string
    vegetarian?: boolean
    maxSpicy?: number
    occasion?: string
    season?: string
    region?: string    /** Só itens com tradução publicada neste idioma (REST `oc_locale`); traz `translations`. */
    locale?: string
}

export async function getFoods(query: FoodsQuery = {}) {
    const {
        page = 1, perPage = 24, search, orderby = 'date', order = 'desc',
        slug, category, letter, vegetarian, maxSpicy, occasion, season, region, locale,
    } = query

    const params: Record<string, string | number | boolean | undefined> = {
        page, per_page: perPage, orderby, order, status: 'publish',
        _fields: locale ? 'id,slug,title,excerpt,date,featured_image_url,acf,translations' : 'id,slug,title,excerpt,date,featured_image_url,acf',
        oc_locale: locale,
        slug: slug ?? undefined,
        search: search ?? undefined,
        oc_category: category ?? undefined,
        oc_letter: letter ?? undefined,
        oc_vegetarian: vegetarian ? 'true' : undefined,
        oc_max_spicy: maxSpicy ?? undefined,
        oc_occasion: occasion ?? undefined,
        oc_season: season ?? undefined,
        oc_region: region ?? undefined,
    }

    return wpFetchWithTotal<WPFood>(`/wp/v2/food${buildParams(params)}`, {
        revalidate: 1800,
        tags: [WP_CACHE_TAGS.foods],
    })
}

export async function getFoodBySlug(slug: string): Promise<WPFood | null> {
    // wpFetchPorSlug e nao wpFetch: `[]` de um wpFetch com falha e
    // indistinguivel de "nao existe", e o notFound() da pagina transformava
    // um soluço do WordPress em 404 permanente aos olhos do Google.
    return wpFetchPorSlug<WPFood>(
        `/wp/v2/food${buildParams({ slug, status: 'publish', _embed: true })}`,
        { revalidate: 21600, tags: [getWPItemTag('food', slug)] },
    )
}

export async function getFoodsByIds(ids: number[]): Promise<WPFood[]> {
    if (!ids.length) return []
    try {
        return await buscarEmLotes(ids, lote => wpBuscarOpcional<WPFood[]>(
            `/wp/v2/food${buildParams({
                include: lote.join(','),
                per_page: lote.length,
                status: 'publish',
                _fields: 'id,slug,title,featured_image_url,acf',
                orderby: 'include',
            })}`,
            { revalidate: 1800, tags: [WP_CACHE_TAGS.foods] },
        ))
    } catch { return [] }
}

export async function getRelatedFoods(excludeId: number, category?: FoodCategory, perPage = 6): Promise<WPFood[]> {
    try {
        // Sem `exclude=<id>` na URL: a lista é a mesma para toda ficha da categoria, então a consulta (e o cache) é compartilhada
        // e a própria ficha sai aqui. Pede-se 1 item a mais para compensar.
        const params: Record<string, string | number | boolean | undefined> = {
            per_page: 25, status: 'publish',
            _fields: 'id,slug,title,featured_image_url,acf',
            orderby: 'date', order: 'desc',
            oc_category: category ?? undefined,
        }
        const pool = (await wpBuscarOpcional<WPFood[]>(
            `/wp/v2/food${buildParams(params)}`,
            { revalidate: 1800, tags: [WP_CACHE_TAGS.foods] },
        )).filter(f => f.id !== excludeId).slice(0, 24)
        const seed = excludeId % (pool.length || 1)
        const shuffled = [...pool.slice(seed), ...pool.slice(0, seed)]
        return shuffled.slice(0, perPage)
    } catch { return [] }
}

export async function getFoodsFeaturedInProduction(productionId: number, limit = 6): Promise<WPFood[]> {
    try {
        const { items, totalPages } = await getFoods({ perPage: 100 })
        const pages = [items]
        for (let p = 2; p <= totalPages; p++) {
            pages.push((await getFoods({ perPage: 100, page: p })).items)
        }
        return pages.flat()
            .filter(f => f.acf?.featured_in_dramas?.includes(productionId))
            .slice(0, limit)
    } catch { return [] }
}

export const FOOD_CATEGORY_LABELS: Record<string, string> = {
    rice:        'Arroz',
    noodles:     'Macarrão',
    soup_stew:   'Sopas e Guisados',
    bbq:         'Churrasco',
    pancake:     'Jeon / Pajeon',
    street_food: 'Street Food',
    banchan:     'Banchan',
    dessert:     'Sobremesas',
    drink:       'Bebidas',
    snack:       'Snacks',
}

export const FOOD_CATEGORY_EMOJI: Record<string, string> = {
    rice:        '🍚',
    noodles:     '🍜',
    soup_stew:   '🍲',
    bbq:         '🥩',
    pancake:     '🥞',
    street_food: '🌮',
    banchan:     '🥗',
    dessert:     '🍡',
    drink:       '🍵',
    snack:       '🍘',
}

// Lista fechada de regiões (17 divisões de primeiro nível da Coreia do Sul) —
// precisa espelhar $valid_regions em plugin de CPTs do WordPress (filtro oc_region).
export const KOREA_REGIONS = [
    'Seoul', 'Busan', 'Daegu', 'Incheon', 'Gwangju', 'Daejeon', 'Ulsan', 'Sejong',
    'Gyeonggi', 'Gangwon', 'Chungbuk', 'Chungnam', 'Jeonbuk', 'Jeonnam',
    'Gyeongbuk', 'Gyeongnam', 'Jeju',
] as const

export type KoreaRegion = typeof KOREA_REGIONS[number]
