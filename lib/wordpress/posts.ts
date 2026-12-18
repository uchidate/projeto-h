import { wpBuscarOpcional, wpFetchWithTotal, buildParams, wpFetchPorSlug } from './client'
import { WP_API_NAMESPACE } from '@/lib/constants/identidade.mjs'
import { getWPItemTag, WP_CACHE_TAGS } from './cache'
import type { WPPost, WPTerm } from './types'

export type PostsQuery = {
    page?: number
    perPage?: number
    category?: string   // slug da categoria
    categoryId?: number // ID direto (sem lookup)
    /** Vários ids (a REST faz OU entre eles). */
    categoryIds?: number[]
    /** Tira posts dessas categorias (`categories_exclude` da REST). */
    categoriesExclude?: number[]
    tag?: string        // slug da tag
    search?: string
    orderby?: 'date' | 'modified' | 'title' | 'menu_order' | 'relevance'
    order?: 'desc' | 'asc'
    slug?: string
    excludeId?: number
    /** Vários ids de uma vez (o `exclude` da REST aceita lista). */
    excludeIds?: number[]
    /** Deslocamento em itens; na REST substitui `page`. */
    offset?: number
    includeIds?: number[]
    /** posts que citam uma entidade específica (link no conteúdo ou meta related_*_slugs) — mais preciso que `search` por nome */
    mentionsType?: 'artist' | 'group' | 'production'
    mentionsSlug?: string
    /** Listagens de cartões não precisam transferir o HTML integral do artigo. */
    includeContent?: boolean
    /** Idioma dos posts (D5-a). Sem valor, o WP devolve só português: traduções nunca vazam em listagem. */
    lang?: string
    /**
     * Segundos de cache. O Next usa o MENOR `revalidate` entre as chamadas de uma página: com 300 aqui, a ficha (que declara 6 h)
     * voltava a renderizar a cada 5 min. Ficha passa 21600; a publicação de post expurga a tag `posts`, então não fica velho.
     */
    revalidate?: number
}

export async function getPosts(query: PostsQuery = {}) {
    const { page = 1, perPage = 12, category, categoryId, categoryIds, categoriesExclude, tag, search, orderby = 'date', order = 'desc', slug, excludeId, excludeIds, offset, includeIds, mentionsType, mentionsSlug, includeContent = true, lang } = query
    const params: Record<string, string | number | boolean | undefined> = {
        page, per_page: perPage, orderby, order, status: 'publish',
        _fields: includeContent
            ? 'id,slug,title,date,excerpt,content,featured_image_url,acf,categories,translations'
            : 'id,slug,title,date,excerpt,featured_image_url,acf,categories,translations',
        lang: lang ?? undefined,
        slug: slug ?? undefined, search: search ?? undefined,
        exclude: excludeIds?.length ? excludeIds.join(',') : (excludeId ?? undefined),
        offset: offset || undefined,
        include: includeIds?.length ? includeIds.join(',') : undefined,
        oc_mentions_type: mentionsType ?? undefined,
        oc_mentions_slug: mentionsType ? mentionsSlug : undefined,
    }
    if (categoryIds?.length) {
        params.categories = categoryIds.join(',')
    } else if (categoryId) {
        params.categories = categoryId
    } else if (category) {
        const cats = await wpBuscarOpcional<WPTerm[]>(`/wp/v2/categories${buildParams({ slug: category, per_page: 1 })}`, { revalidate: 3600 })
        if (cats[0]) params.categories = cats[0].id
    }
    if (categoriesExclude?.length) params.categories_exclude = categoriesExclude.join(',')
    if (tag) {
        const tags = await wpBuscarOpcional<WPTerm[]>(`/wp/v2/tags${buildParams({ slug: tag, per_page: 1 })}`, { revalidate: 3600 })
        if (tags[0]) params.tags = tags[0].id
    }
    return wpFetchWithTotal<WPPost>(`/wp/v2/posts${buildParams(params)}`, {
        revalidate: query.revalidate ?? 300, tags: [WP_CACHE_TAGS.posts],
    })
}

export async function getPostBySlug(slug: string, lang?: string): Promise<WPPost | null> {
    // wpFetchPorSlug e nao wpFetch: `[]` de um wpFetch com falha e
    // indistinguivel de "nao existe", e o notFound() da pagina transformava
    // um soluço do WordPress em 404 permanente aos olhos do Google.
    return wpFetchPorSlug<WPPost>(
        `/wp/v2/posts${buildParams({ slug, status: 'publish', _embed: true, lang })}`,
        { revalidate: 300, tags: [getWPItemTag('post', slug)] },
    )
}

/**
 * Slug de um post pelo ID, só o campo necessário (link curto `/i/{id}` das redes sociais).
 *
 * Ausência do post devolve `null`; WordPress fora do ar LANÇA (via `wpFetchPorSlug`): quem chama decide a
 * resposta sem transformar um soluço do CMS em "não existe". O slug de um post quase não muda, então o cache é longo.
 */
export async function getPostSlugById(id: number): Promise<string | null> {
    const post = await wpFetchPorSlug<Pick<WPPost, 'slug'>>(
        `/wp/v2/posts${buildParams({ include: id, status: 'publish', per_page: 1, _fields: 'slug' })}`,
        { revalidate: 86400, tags: [WP_CACHE_TAGS.posts] },
    )
    return post?.slug ?? null
}

export async function getCategories() {
    const categories = await wpBuscarOpcional<WPTerm[]>(`/wp/v2/categories${buildParams({
        per_page: 100, hide_empty: true, orderby: 'count', order: 'desc',
    })}`, { revalidate: 3600, tags: [WP_CACHE_TAGS.categories] })
    return categories.filter(c => c.slug !== 'uncategorized')
}

const RELATED_FIELDS = 'id,slug,title,date,excerpt,featured_image_url,acf,categories,tags,related_entities'

export async function getRelatedPosts(post: WPPost, limit = 4): Promise<WPPost[]> {
    const tagIds = post.tags ?? []
    const catIds = post.categories ?? []

    const [tagResults, catResults] = await Promise.all([
        tagIds.length > 0
            ? wpFetchWithTotal<WPPost>(`/wp/v2/posts${buildParams({
                per_page: 20, status: 'publish', tags: tagIds.join(','),
                exclude: post.id, _fields: RELATED_FIELDS,
              })}`, { revalidate: 300, tags: [WP_CACHE_TAGS.posts] })
            : Promise.resolve({ items: [] as WPPost[], total: 0 }),
        catIds.length > 0
            ? wpFetchWithTotal<WPPost>(`/wp/v2/posts${buildParams({
                per_page: 20, status: 'publish', categories: catIds.join(','),
                exclude: post.id, _fields: RELATED_FIELDS,
              })}`, { revalidate: 300, tags: [WP_CACHE_TAGS.posts] })
            : Promise.resolve({ items: [] as WPPost[], total: 0 }),
    ])

    // Deduplicate
    const seen = new Set<number>()
    const candidates: WPPost[] = []
    for (const p of [...tagResults.items, ...catResults.items]) {
        if (!seen.has(p.id)) { seen.add(p.id); candidates.push(p) }
    }

    // Score: mesmo grupo protagonista pesa mais que tag/categoria — "mais sobre
    // esse grupo" é mais relevante pro leitor do que só compartilhar assunto.
    const tagSet = new Set(tagIds)
    const catSet = new Set(catIds)
    const groupSlugSet = new Set((post.related_entities?.groups ?? []).map(g => g.slug))
    return candidates
        .map(p => {
            const sharedTags = (p.tags ?? []).filter(t => tagSet.has(t)).length
            const sharedCats = (p.categories ?? []).filter(c => catSet.has(c)).length
            const sharedGroups = groupSlugSet.size > 0
                ? (p.related_entities?.groups ?? []).filter(g => groupSlugSet.has(g.slug)).length
                : 0
            return { p, score: sharedGroups * 6 + sharedTags * 3 + sharedCats }
        })
        .sort((a, b) => b.score - a.score || new Date(b.p.date).getTime() - new Date(a.p.date).getTime())
        .slice(0, limit)
        .map(s => s.p)
}

/**
 * Posts para a barra lateral do blog: os 5 imediatamente APÓS a página atual.
 *
 * Antes buscava sempre os mais recentes, o que deixava o bloco olhando para
 * trás: na página 2 ele listava exatamente os primeiros cards da página 1, por
 * onde o leitor acabara de passar. Ancorar no offset da página faz o bloco
 * apontar sempre para conteúdo ainda não visto — que é o que "continue no
 * arquivo" promete. Na última página o offset ultrapassa o total, a resposta
 * vem vazia e o bloco simplesmente não aparece.
 */
export async function getSidebarPosts(currentPage = 1, perPage = 13, categoriesExclude: number[] = [], lang?: string) {
    return wpBuscarOpcional<WPPost[]>(
        `/wp/v2/posts${buildParams({ per_page: 5, offset: currentPage * perPage, status: 'publish', orderby: 'date', order: 'desc', lang: lang ?? undefined, categories_exclude: categoriesExclude.length ? categoriesExclude.join(',') : undefined, _fields: 'id,slug,title,date,acf,featured_image_url,categories' })}`,
        { revalidate: 300, tags: [WP_CACHE_TAGS.posts] },
    )
}

function semAcento(s: string): string {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

/** Mantém só os posts que citam o nome no título ou no resumo — a busca do WP também devolve acerto por palavra solta. */
export function filtrarPostsQueCitam<T extends { title: { rendered: string }; excerpt?: { rendered: string } }>(posts: T[], nome: string): T[] {
    const alvo = semAcento(nome).trim()
    if (alvo.length < 3) return []
    return posts.filter(p => semAcento(`${p.title.rendered} ${p.excerpt?.rendered ?? ''}`).includes(alvo))
}

/**
 * Matérias do blog em português cujo título ou resumo citam o nome, lidas do índice do WordPress
 * (`/mencoes-posts`, de `hh.mjs indice-mencoes`). Evita `search=` no WP, que varre o texto de todos
 * os posts (1 a 9 s). `null` = índice ausente ou nome fora dele: quem chama volta à busca.
 */
async function idsDePostsDoIndice(nome: string): Promise<number[] | null> {
    const r = await wpBuscarOpcional<{ indexado?: boolean; ids?: number[] }>(
        `/${WP_API_NAMESPACE}/mencoes-posts${buildParams({ nome })}`,
        { revalidate: 21600 },
    ).catch(() => null)
    return r && r.indexado === true && Array.isArray(r.ids) ? r.ids : null
}

/** `getPosts` por nome: usa o índice quando o nome está nele e cai na busca de texto quando não está. */
export async function getPostsCitando(nome: string, query: Omit<PostsQuery, 'search' | 'includeIds'> = {}) {
    const ids = await idsDePostsDoIndice(nome)
    if (ids === null) return getPosts({ ...query, search: nome })
    if (ids.length === 0) return { items: [] as WPPost[], total: 0, totalPages: 0 }
    return getPosts({ ...query, includeIds: ids.slice(0, query.perPage ?? 12), orderby: 'date', order: 'desc' })
}

/** Matérias do blog que citam o nome (ficha de comida ou empresa). Falha de rede não derruba a ficha. */
export async function getPostsQueCitam(nome: string, limit = 3) {
    try {
        const { items } = await getPostsCitando(nome, { perPage: 12, includeContent: false })
        return filtrarPostsQueCitam(items, nome).slice(0, limit)
    } catch {
        return []
    }
}
