/**
 * Itens da lista curada da Amazon (EUA e Reino Unido) para visitantes de fora do Brasil.
 * Sem preço de propósito: a Amazon só permite exibir preço pela API de produtos.
 */
export type TipoDeFicha = 'artista' | 'grupo' | 'producao'

export interface ItemAmazon {
    id: number
    nome: string
    /** Rótulo curto da categoria, mostrado no cartão. */
    categoria: string
    busca: string
    /** Código do produto na Amazon dos EUA. Só onde o anúncio é estável e vendido pela marca ou pela Amazon; sem ele, vale a busca. */
    asin?: string
    /** Código no Reino Unido, só quando confirmado (o mesmo produto costuma ter outro código lá). */
    asinUk?: string
    fichas: readonly TipoDeFicha[]
    /** Slugs de grupo para os quais o item é específico: aparece primeiro nessas fichas. */
    grupos?: readonly string[]
}

const FA: readonly TipoDeFicha[] = ['artista', 'grupo']
const OBRA: readonly TipoDeFicha[] = ['producao']
const TODAS: readonly TipoDeFicha[] = ['artista', 'grupo', 'producao']

export const ITENS_AMAZON: readonly ItemAmazon[] = [
    { id: 1, categoria: 'Light stick', nome: 'BTS official light stick (Army Bomb)', busca: 'BTS official light stick Army Bomb', fichas: FA, grupos: ['bts'] },
    { id: 2, categoria: 'Light stick', nome: 'BLACKPINK official light stick', busca: 'BLACKPINK official light stick hammer', fichas: FA, grupos: ['blackpink'] },
    { id: 3, categoria: 'Light stick', nome: 'Stray Kids official light stick', busca: 'Stray Kids official light stick Nachimbong', fichas: FA, grupos: ['stray-kids'] },
    { id: 4, categoria: 'Light stick', nome: 'TWICE official light stick', busca: 'TWICE official light stick Candybong', fichas: FA, grupos: ['twice'] },
    { id: 5, categoria: 'Light stick', nome: 'SEVENTEEN official light stick', busca: 'SEVENTEEN official light stick Caratbong', fichas: FA, grupos: ['seventeen'] },
    { id: 6, categoria: 'Light stick', nome: 'ENHYPEN official light stick', busca: 'ENHYPEN official light stick', fichas: FA, grupos: ['enhypen'] },
    { id: 7, categoria: 'Photocards', nome: 'Hard toploaders for photocards', busca: 'photocard toploader 3x4 hard 35pt', fichas: FA },
    { id: 8, categoria: 'Photocards', nome: 'K-pop photocard binder', busca: 'kpop photocard binder 4 pocket A5', fichas: FA },
    { id: 9, categoria: 'Photocards', nome: 'Photocard sleeves', busca: 'photocard sleeves penny sleeves 61x88', fichas: FA },
    { id: 10, categoria: 'Fan gear', nome: 'Korean photo booth frame', busca: 'photo booth frame korean life four cuts', fichas: FA },
    { id: 11, categoria: 'Fan gear', nome: 'Acrylic stand for albums and light sticks', busca: 'acrylic display stand kpop album lightstick', fichas: FA },
    { id: 12, categoria: 'Fan gear', nome: 'Clear bag for concerts', busca: 'clear stadium bag concert', fichas: FA },
    { id: 13, categoria: 'Fan gear', nome: 'Official K-pop photobooks', busca: 'official kpop photobook', fichas: FA },
    { id: 14, categoria: 'K-beauty', nome: 'COSRX Snail Mucin 96 Power Essence', busca: 'COSRX Snail Mucin 96 essence', asin: 'B00PBX3L7K', asinUk: 'B00PBX3L7K', fichas: TODAS },
    { id: 15, categoria: 'K-beauty', nome: 'Beauty of Joseon Relief Sun SPF50', busca: 'Beauty of Joseon Relief Sun Rice Probiotics SPF50', fichas: TODAS },
    { id: 16, categoria: 'K-beauty', nome: 'Anua Heartleaf 77% Soothing Toner', busca: 'Anua Heartleaf 77 soothing toner', fichas: TODAS },
    { id: 17, categoria: 'K-beauty', nome: 'Laneige Lip Sleeping Mask', busca: 'Laneige Lip Sleeping Mask Berry', asin: 'B07XXPHQZK', asinUk: 'B07XXPHQZK', fichas: TODAS },
    { id: 18, categoria: 'K-beauty', nome: 'Round Lab Birch Juice Sunscreen', busca: 'Round Lab Birch Juice sunscreen SPF50', fichas: TODAS },
    { id: 19, categoria: 'K-beauty', nome: 'Korean sheet masks, variety pack', busca: 'korean sheet mask variety pack', fichas: TODAS },
    { id: 20, categoria: 'K-beauty', nome: 'Medicube Zero Pore Pad', busca: 'Medicube Zero Pore Pad 2.0', fichas: TODAS },
    { id: 21, categoria: 'Korean food', nome: 'Nongshim Shin Ramyun', busca: 'Nongshim Shin Ramyun noodle soup multipack', asin: 'B00MRPLYGA', fichas: OBRA },
    { id: 22, categoria: 'Korean food', nome: 'Samyang Buldak hot chicken ramen', busca: 'Samyang Buldak hot chicken ramen multipack', fichas: OBRA },
    { id: 23, categoria: 'Korean food', nome: 'Sempio gochujang', busca: 'gochujang red pepper paste Sempio', fichas: OBRA },
    { id: 24, categoria: 'Korean food', nome: 'Korean snack box (Pepero, Choco Pie)', busca: 'Korean snack box Pepero Choco Pie', fichas: OBRA },
    { id: 25, categoria: 'Korean food', nome: 'Tteokbokki kit', busca: 'tteokbokki rice cake kit instant', fichas: OBRA },
    { id: 26, categoria: 'Kitchen', nome: 'Korean stainless steel chopsticks and spoon set', busca: 'Korean stainless steel chopsticks spoon set', fichas: OBRA },
    { id: 27, categoria: 'Kitchen', nome: 'Korean stone bowl (dolsot)', busca: 'Korean stone bowl dolsot ttukbaegi', fichas: OBRA },
    { id: 28, categoria: 'Kitchen', nome: 'Kimchi container', busca: 'kimchi container Lock and Lock', fichas: OBRA },
    { id: 29, categoria: 'Kitchen', nome: 'Korean BBQ stovetop grill pan', busca: 'Korean BBQ grill pan stovetop', fichas: OBRA },
    { id: 30, categoria: 'Kitchen', nome: 'Korean stainless steel rice bowl', busca: 'Korean stainless steel rice bowl', fichas: OBRA },
    { id: 31, categoria: 'Learn Korean', nome: 'Talk To Me In Korean, Level 1', busca: 'Talk To Me In Korean Level 1 textbook', asin: '1942791127', fichas: TODAS },
    { id: 32, categoria: 'Learn Korean', nome: 'Korean From Zero! book 1', busca: 'Korean From Zero book 1', fichas: TODAS },
    { id: 33, categoria: 'Learn Korean', nome: 'Hangul handwriting practice book', busca: 'Korean hangul handwriting practice book', fichas: TODAS },
    { id: 34, categoria: 'Learn Korean', nome: 'Hangul keyboard stickers', busca: 'Korean keyboard stickers hangul', fichas: TODAS },
    { id: 35, categoria: 'Books', nome: 'Pachinko by Min Jin Lee', busca: 'Pachinko Min Jin Lee paperback', fichas: OBRA },
    { id: 36, categoria: 'Books', nome: 'The Vegetarian by Han Kang', busca: 'The Vegetarian Han Kang', fichas: OBRA },
    { id: 37, categoria: 'Books', nome: 'Solo Leveling, volume 1', busca: 'Solo Leveling Vol 1 manhwa', fichas: OBRA },
    { id: 38, categoria: 'K-drama', nome: 'Squid Game on Blu-ray', busca: 'Squid Game complete series Blu-ray', fichas: OBRA },
    { id: 39, categoria: 'K-drama', nome: 'Crash Landing on You on Blu-ray', busca: 'Crash Landing on You Blu-ray', fichas: OBRA },
    { id: 40, categoria: 'Fan gear', nome: 'K-pop room decor, plush blanket', busca: 'kpop room decor plush blanket', fichas: FA },
]

/** Hash simples e estável do slug: dá a cada ficha uma ordem própria sem sorteio (a mesma ficha sempre mostra os mesmos itens). */
function hashDoSlug(slug: string): number {
    let h = 0
    for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0
    return h
}

/** Até `quantos` itens para a ficha: primeiro os do próprio grupo, depois os do tipo da ficha, em ordem estável por slug. */
export function itensParaFicha(tipo: TipoDeFicha, slug: string, quantos = 6, itens: readonly ItemAmazon[] = ITENS_AMAZON): ItemAmazon[] {
    const doTipo = itens.filter((i) => i.fichas.includes(tipo))
    const proprios = doTipo.filter((i) => i.grupos?.includes(slug))
    const genericos = doTipo.filter((i) => !i.grupos)
    const inicio = genericos.length ? hashDoSlug(slug) % genericos.length : 0
    const girados = [...genericos.slice(inicio), ...genericos.slice(0, inicio)]
    return [...proprios, ...girados].slice(0, quantos)
}
