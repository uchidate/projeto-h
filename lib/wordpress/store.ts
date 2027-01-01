import { wpFetchWithTotal } from './client'
import { WP_CACHE_TAGS } from './cache'
import { garantirRankingRemoto } from './ranking-remoto'

export type StoreProduct = {
    id: number
    /** Marcado só pela vitrine (vitrine.ts): candidato do slot de descoberta, fora do pool ordenado. Nunca vem do WordPress. */
    descoberta?: boolean
    /** Marcado por `aplicarPrecoVencido`: o preço existia, mas está parado há dias e foi tirado da tela (o produto e o link ficam). */
    preco_vencido?: boolean
    /** "dd/mm" quando o preço não é relido há dias (marcarPrecoAntigo). Nunca vem do WordPress. */
    precoVistoEm?: string
    title: { rendered: string }
    date_gmt: string
    acf: {
        price: string | null
        original_price: string | null
        image_url: string | null
        affiliate_url: string | null
        store: string | null          // shopee | amazon | mercadolivre | magalu | shein | outro
        category: string | null       // kpop_album | lightstick | kbeauty | kdrama | clothing | acessorios | photocard | snacks | outros
        badge: string | null
        rating: number | null
        sold_count: string | null
        commission_rate?: string | null  // % de afiliado; só a Shopee preenche (API oficial)
        featured: boolean | null
        is_hidden: boolean | null
        position: number | null
        related_group: number | null
        related_artist: number | null
        price_history: { date: string; price: string }[] | null
    }
}

/** Preço em texto brasileiro ("R$ 1.234,56") para número; NaN quando vazio ou ilegível. */
export function parsePrecoBR(s: string | null | undefined): number {
    if (!s || !/\d/.test(s)) return NaN // "sob consulta" não é preço zero
    return Number(s.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'))
}

/** Calcula o desconto real a partir dos dois preços já gravados — nunca inventa percentual. */
export function calcularDesconto(price?: string | null, originalPrice?: string | null): number | null {
    if (!price || !originalPrice) return null
    const atual = parsePrecoBR(price)
    const original = parsePrecoBR(originalPrice)
    if (!Number.isFinite(atual) || !Number.isFinite(original) || original <= atual) return null
    return Math.round(((original - atual) / original) * 100)
}

/**
 * Queda real de preço: o maior valor registrado na janela contra o atual. Só existe quando o
 * histórico tem leituras na janela, o preço atual é menor que o maior delas e a queda passa de
 * `minimoPercentual` — preço parado ou oscilação de centavos nunca vira "queda".
 */
export function quedaDePreco(
    price: string | null,
    history: { date: string; price: string }[] | null,
    dias = 30,
    minimoPercentual = 5,
): { de: number; percentual: number } | null {
    if (!price || !history || history.length < 2) return null
    const atual = parsePrecoBR(price)
    if (!Number.isFinite(atual) || atual <= 0) return null
    const limite = Date.now() - dias * 24 * 60 * 60 * 1000
    const janela = history.filter(h => new Date(h.date).getTime() >= limite).map(h => parsePrecoBR(h.price)).filter(Number.isFinite)
    if (janela.length < 2) return null
    const maior = Math.max(...janela)
    if (maior <= atual) return null
    const percentual = Math.round(((maior - atual) / maior) * 100)
    return percentual >= minimoPercentual ? { de: maior, percentual } : null
}

/**
 * true só quando o preço atual é o menor da janela E já foi mais alto nela (houve queda real).
 * Preço que ficou igual o tempo todo não é "menor preço": antes do histórico diário isso passava
 * despercebido, com leituras diárias todo produto estável ganharia o selo.
 */
/** Leitura do preço de hoje contra o histórico diário que a loja guarda; só devolve o que o histórico prova. */
export interface LeituraDePreco {
    /** Quanto o preço de hoje está abaixo da média dos últimos 30 dias (reais inteiros e percentual). */
    abaixoDaMedia: { reais: number; percentual: number } | null
    /** Há quantos dias o preço não era tão baixo (ou, se nunca foi mais baixo, quantos dias o histórico cobre). */
    menorHaDias: number | null
}

export function leituraDePreco(price: string | null, history: { date: string; price: string }[] | null, agora = Date.now()): LeituraDePreco {
    const vazio: LeituraDePreco = { abaixoDaMedia: null, menorHaDias: null }
    if (!price || !history || history.length < 7) return vazio
    const atual = parsePrecoBR(price)
    if (!Number.isFinite(atual) || atual <= 0) return vazio
    const DIA = 24 * 60 * 60 * 1000
    const pontos = history
        .map(h => ({ t: new Date(h.date).getTime(), v: parsePrecoBR(h.price) }))
        .filter(h => Number.isFinite(h.t) && Number.isFinite(h.v) && h.v > 0)
        .sort((a, b) => a.t - b.t)
    if (pontos.length < 7) return vazio

    const janela = pontos.filter(h => h.t >= agora - 30 * DIA)
    let abaixoDaMedia: LeituraDePreco['abaixoDaMedia'] = null
    if (janela.length >= 7) {
        const media = janela.reduce((soma, h) => soma + h.v, 0) / janela.length
        const diferenca = media - atual
        // Diferença pequena é ruído (centavos): exige pelo menos R$ 2 e 5% da média.
        if (diferenca >= 2 && diferenca / media >= 0.05) abaixoDaMedia = { reais: Math.round(diferenca), percentual: Math.round((diferenca / media) * 100) }
    }

    // Último dia em que o preço esteve claramente abaixo do de hoje (mais de 1% abaixo, para não contar variação de centavos).
    const maisBarato = [...pontos].reverse().find(h => h.v < atual * 0.99)
    const primeiro = pontos[0].t
    const dias = Math.floor(((maisBarato ? agora - maisBarato.t : agora - primeiro)) / DIA)
    const menorHaDias = dias >= 14 ? dias : null
    return { abaixoDaMedia, menorHaDias }
}

export function ehMenorPrecoEmDias(price: string | null, history: { date: string; price: string }[] | null, dias = 30): boolean {
    if (!price || !history || history.length < 2) return false
    const atual = parsePrecoBR(price)
    if (!Number.isFinite(atual)) return false
    const limite = Date.now() - dias * 24 * 60 * 60 * 1000
    const janela = history.filter(h => new Date(h.date).getTime() >= limite).map(h => parsePrecoBR(h.price)).filter(Number.isFinite)
    if (janela.length < 2) return false
    return atual <= Math.min(...janela) && Math.max(...janela) > atual
}

/** Data real de publicação do post — nunca "novo" fabricado. */
export function ehNovo(dateGmt: string, dias = 14): boolean {
    const publicado = new Date(`${dateGmt}Z`).getTime()
    if (!Number.isFinite(publicado)) return false
    return Date.now() - publicado <= dias * 24 * 60 * 60 * 1000
}

export const STORE_LABELS: Record<string, string> = {
    shopee:       'Shopee',
    amazon:       'Amazon',
    mercadolivre: 'Mercado Livre',
    magalu:       'Magalu',
    shein:        'Shein',
    outro:        'Parceiros',
}

export const CATEGORY_LABELS: Record<string, string> = {
    kpop_album:  'Álbuns K-Pop',
    lightstick:  'Lightsticks',
    kbeauty:     'K-Beauty',
    kdrama:      'K-Drama',
    clothing:    'Moda',
    acessorios:  'Acessórios',
    photocard:   'Photocards',
    snacks:      'Snacks',
    alimenta:    'Comida Coreana', // valor gravado por engano no lugar de "snacks" nos produtos importados
    outros:      'Outros',
}

/** Lojas cujo preço é atualizado todo dia pela rotina do servidor (ops/loja). Nas demais o preço é manual e nunca vence. */
const LOJAS_COM_PRECO_AUTOMATICO = ['shopee', 'mercadolivre']
export const DIAS_PRECO_VENCIDO = 7

/**
 * Preço que a rotina parou de atualizar (ex.: a API do Mercado Livre passou a responder 403 em nov/2026)
 * não pode aparecer como atual: vira "sem preço" e o produto segue com o link de afiliado. Volta sozinho
 * quando a rotina voltar a gravar o histórico do dia.
 */
export function aplicarPrecoVencido(p: StoreProduct, agora: number = Date.now()): StoreProduct {
    const loja = p.acf.store ?? ''
    if (!LOJAS_COM_PRECO_AUTOMATICO.includes(loja) || !p.acf.price) return p
    const ultimo = p.acf.price_history?.at(-1)?.date
    if (!ultimo) return p
    const idade = (agora - Date.parse(`${ultimo}T12:00:00Z`)) / 86_400_000
    if (!(idade > DIAS_PRECO_VENCIDO)) return p
    return { ...p, preco_vencido: true, acf: { ...p.acf, price: null, original_price: null } }
}

export function formatCategory(category: string): string {
    return CATEGORY_LABELS[category] ?? category.replace(/_/g, ' ')
}

/** Lojas com leitura diária de preço: sem leitura há dias, o número guardado já não vale. */
const LOJAS_COM_LEITURA = new Set(['mercadolivre', 'shopee'])
export const DIAS_DE_VALIDADE_DO_PRECO = 5

/**
 * Preço sem leitura recente continua aparecendo, com a data em que foi visto; desconto e queda saem,
 * porque não dá mais para garantir. Quem não tem histórico (cadastro à mão) fica como está.
 * Em 2026-11 a API do Mercado Livre parou de entregar preço e o site mostrou o antigo por dez dias.
 */
export function marcarPrecoAntigo(p: StoreProduct, agora = Date.now()): StoreProduct {
    const ultima = p.acf.price_history?.at(-1)?.date
    if (!p.acf.price || !ultima || !LOJAS_COM_LEITURA.has(p.acf.store ?? '')) return p
    if (agora - new Date(ultima).getTime() <= DIAS_DE_VALIDADE_DO_PRECO * 24 * 60 * 60 * 1000) return p
    const [, mes, dia] = ultima.split('-')
    return { ...p, precoVistoEm: `${dia}/${mes}`, acf: { ...p.acf, original_price: null, price_history: null } }
}

/** Todos os produtos, de qualquer loja. Só para as páginas da loja; o resto do site usa getStoreProducts. */
export async function getStoreProductsDaLoja(): Promise<StoreProduct[]> {
    // Toda rota que ordena prateleira lê os produtos antes; aqui o ranking remoto já fica em memória
    // para o ordenarPrateleira (síncrono) usar. Não lança: falha mantém o ranking anterior ou o arquivo.
    await garantirRankingRemoto()
    // 1 h (era 5 min): a vitrine entra em toda ficha (artista, grupo, produção) e o Next usa o MENOR revalidate da página,
    // então estes 300 s derrubavam o cache de 6 h das fichas para 5 min. Mudança de produto e de preço revalida pela tag storeProducts.
    const opts = { revalidate: 3600, tags: [WP_CACHE_TAGS.storeProducts] }
    const first = await wpFetchWithTotal<StoreProduct>(
        '/wp/v2/store_products?per_page=100&page=1&orderby=id&order=asc&status=publish',
        opts,
    )
    if (!Array.isArray(first.items)) return []
    const items = [...first.items]
    for (let page = 2; page <= first.totalPages; page++) {
        const next = await wpFetchWithTotal<StoreProduct>(
            `/wp/v2/store_products?per_page=100&page=${page}&orderby=id&order=asc&status=publish`,
            opts,
        )
        items.push(...next.items)
    }
    return items.map(p => semQuedaEmFaixa(marcarPrecoAntigo(p)))
}

/** Preço "a partir de" é o da variação mais barata: ela sai e volta de estoque, e isso não é queda de preço. */
function semQuedaEmFaixa(p: StoreProduct): StoreProduct {
    return /^a partir de /i.test(p.acf.price ?? '') ? { ...p, acf: { ...p.acf, original_price: null, price_history: null } } : p
}

/**
 * Produtos das vitrines fora da loja: só Shopee (decisão do dono, 2026-12-03: o Mercado Livre
 * não vinha convertendo em comissão e fica só nas páginas da loja).
 */
export async function getStoreProducts(): Promise<StoreProduct[]> {
    return (await getStoreProductsDaLoja()).filter(p => p.acf.store === 'shopee')
}

export async function getStoreProductsByGroupId(groupId: number, ler = getStoreProducts): Promise<StoreProduct[]> {
    const products = await ler()
    return products.filter(p => !p.acf.is_hidden && p.acf.related_group === groupId)
}

export async function getStoreProductsByArtistId(artistId: number, ler = getStoreProducts): Promise<StoreProduct[]> {
    const products = await ler()
    return products.filter(p => !p.acf.is_hidden && p.acf.related_artist === artistId)
}

/** IDs de artista/grupo com pelo menos um produto visível vinculado — para o selo "Na loja" nas listagens. */
export async function getEntityIdsWithProducts(): Promise<{ artistIds: Set<number>; groupIds: Set<number> }> {
    const products = await getStoreProducts()
    const artistIds = new Set<number>()
    const groupIds = new Set<number>()
    for (const p of products) {
        if (p.acf.is_hidden) continue
        if (p.acf.related_artist) artistIds.add(p.acf.related_artist)
        if (p.acf.related_group) groupIds.add(p.acf.related_group)
    }
    return { artistIds, groupIds }
}

/** Vínculo explícito (campo `linked_products` de company/food) em vez do matching textual. */
export async function getStoreProductsByIds(ids: number[]): Promise<StoreProduct[]> {
    if (ids.length === 0) return []
    const products = await getStoreProducts()
    const byId = new Map(products.map(p => [p.id, p]))
    return ids.map(id => byId.get(id)).filter((p): p is StoreProduct => !!p && !p.acf.is_hidden)
}

/** Tipo de página para a vitrine de reserva: o que combina com quem está lendo. */
export type TipoVitrine = 'kpop' | 'drama' | 'merch'

const CATEGORIAS_POR_TIPO: Record<TipoVitrine, readonly string[]> = {
    kpop: ['photocard', 'lightstick', 'kpop_album', 'kbeauty', 'clothing', 'acessorios'],
    // 'alimenta' é o valor antigo de comida; os cadastros novos usam 'snacks'. Sem 'snacks' e 'kdrama', a reserva
    // das páginas de ator e de produção deixava de fora a comida nova e o merch de dorama (2026-11-17).
    drama: ['kdrama', 'snacks', 'alimenta', 'kbeauty', 'acessorios', 'outros'],
    // Reserva das fichas de ídolo e grupo sem produto próprio: só merch de K-pop. Ali o clique é photocard e álbum;
    // os cliques em K-beauty de ficha vieram de atores (Umami, 28 dias até 2026-11-18).
    merch: ['photocard', 'lightstick', 'kpop_album', 'clothing', 'acessorios'],
}

/**
 * Vitrine de reserva (páginas sem produto próprio): só produto com preço e link, do tipo que combina
 * com a página (K-pop → photocard, lightstick, álbum; drama → comida e K-beauty). Antes eram só os
 * "destaques", que hoje estão quase todos sem preço, e o mesmo macarrão aparecia na ficha de qualquer artista.
 * Se o filtro deixa menos de 3, completa com os demais com preço, para a vitrine não esvaziar.
 */
export async function getFeaturedStoreProducts(limit = 5, tipo?: TipoVitrine): Promise<StoreProduct[]> {
    const products = await getStoreProducts()
    const validos = products.filter(p => !p.acf.is_hidden && p.acf.affiliate_url && (p.acf.price || p.preco_vencido))
    const doTipo = tipo ? validos.filter(p => CATEGORIAS_POR_TIPO[tipo].includes(p.acf.category ?? '')) : validos
    const base = doTipo.length >= 3 ? doTipo : validos
    const peso = (p: StoreProduct) => (p.acf.featured ? 2 : 0) + (calcularDesconto(p.acf.price, p.acf.original_price) !== null ? 1 : 0)
    return [...base].sort((a, b) => peso(b) - peso(a) || (a.acf.position ?? 999) - (b.acf.position ?? 999)).slice(0, limit)
}
