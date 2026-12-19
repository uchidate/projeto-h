/**
 * Itens da lista curada da Amazon (EUA e Reino Unido) para visitantes de fora do Brasil.
 * Sem preço de propósito: a Amazon só permite exibir preço pela API de produtos.
 */
export type TipoDeFicha = 'artista' | 'grupo' | 'producao'

export interface ItemAmazon {
    id: number
    nome: string
    busca: string
    fichas: readonly TipoDeFicha[]
    /** Slugs de grupo para os quais o item é específico: aparece primeiro nessas fichas. */
    grupos?: readonly string[]
}

const FA: readonly TipoDeFicha[] = ['artista', 'grupo']
const OBRA: readonly TipoDeFicha[] = ['producao']
const TODAS: readonly TipoDeFicha[] = ['artista', 'grupo', 'producao']

export const ITENS_AMAZON: readonly ItemAmazon[] = [
    { id: 1, nome: 'BTS official light stick (Army Bomb)', busca: 'BTS official light stick Army Bomb', fichas: FA, grupos: ['bts'] },
    { id: 2, nome: 'BLACKPINK official light stick', busca: 'BLACKPINK official light stick hammer', fichas: FA, grupos: ['blackpink'] },
    { id: 3, nome: 'Stray Kids official light stick', busca: 'Stray Kids official light stick Nachimbong', fichas: FA, grupos: ['stray-kids'] },
    { id: 4, nome: 'TWICE official light stick', busca: 'TWICE official light stick Candybong', fichas: FA, grupos: ['twice'] },
    { id: 5, nome: 'SEVENTEEN official light stick', busca: 'SEVENTEEN official light stick Caratbong', fichas: FA, grupos: ['seventeen'] },
    { id: 6, nome: 'ENHYPEN official light stick', busca: 'ENHYPEN official light stick', fichas: FA, grupos: ['enhypen'] },
    { id: 7, nome: 'Hard toploaders for photocards', busca: 'photocard toploader 3x4 hard 35pt', fichas: FA },
    { id: 8, nome: 'K-pop photocard binder', busca: 'kpop photocard binder 4 pocket A5', fichas: FA },
    { id: 9, nome: 'Photocard sleeves', busca: 'photocard sleeves penny sleeves 61x88', fichas: FA },
    { id: 10, nome: 'Korean photo booth frame', busca: 'photo booth frame korean life four cuts', fichas: FA },
    { id: 11, nome: 'Acrylic stand for albums and light sticks', busca: 'acrylic display stand kpop album lightstick', fichas: FA },
    { id: 12, nome: 'Clear bag for concerts', busca: 'clear stadium bag concert', fichas: FA },
    { id: 13, nome: 'Official K-pop photobooks', busca: 'official kpop photobook', fichas: FA },
    { id: 14, nome: 'COSRX Snail Mucin 96 Power Essence', busca: 'COSRX Snail Mucin 96 essence', fichas: TODAS },
    { id: 15, nome: 'Beauty of Joseon Relief Sun SPF50', busca: 'Beauty of Joseon Relief Sun Rice Probiotics SPF50', fichas: TODAS },
    { id: 16, nome: 'Anua Heartleaf 77% Soothing Toner', busca: 'Anua Heartleaf 77 soothing toner', fichas: TODAS },
    { id: 17, nome: 'Laneige Lip Sleeping Mask', busca: 'Laneige Lip Sleeping Mask Berry', fichas: TODAS },
    { id: 18, nome: 'Round Lab Birch Juice Sunscreen', busca: 'Round Lab Birch Juice sunscreen SPF50', fichas: TODAS },
    { id: 19, nome: 'Korean sheet masks, variety pack', busca: 'korean sheet mask variety pack', fichas: TODAS },
    { id: 20, nome: 'Medicube Zero Pore Pad', busca: 'Medicube Zero Pore Pad 2.0', fichas: TODAS },
    { id: 21, nome: 'Nongshim Shin Ramyun', busca: 'Nongshim Shin Ramyun noodle soup multipack', fichas: OBRA },
    { id: 22, nome: 'Samyang Buldak hot chicken ramen', busca: 'Samyang Buldak hot chicken ramen multipack', fichas: OBRA },
    { id: 23, nome: 'Sempio gochujang', busca: 'gochujang red pepper paste Sempio', fichas: OBRA },
    { id: 24, nome: 'Korean snack box (Pepero, Choco Pie)', busca: 'Korean snack box Pepero Choco Pie', fichas: OBRA },
    { id: 25, nome: 'Tteokbokki kit', busca: 'tteokbokki rice cake kit instant', fichas: OBRA },
    { id: 26, nome: 'Korean stainless steel chopsticks and spoon set', busca: 'Korean stainless steel chopsticks spoon set', fichas: OBRA },
    { id: 27, nome: 'Korean stone bowl (dolsot)', busca: 'Korean stone bowl dolsot ttukbaegi', fichas: OBRA },
    { id: 28, nome: 'Kimchi container', busca: 'kimchi container Lock and Lock', fichas: OBRA },
    { id: 29, nome: 'Korean BBQ stovetop grill pan', busca: 'Korean BBQ grill pan stovetop', fichas: OBRA },
    { id: 30, nome: 'Korean stainless steel rice bowl', busca: 'Korean stainless steel rice bowl', fichas: OBRA },
    { id: 31, nome: 'Talk To Me In Korean, Level 1', busca: 'Talk To Me In Korean Level 1 textbook', fichas: TODAS },
    { id: 32, nome: 'Korean From Zero! book 1', busca: 'Korean From Zero book 1', fichas: TODAS },
    { id: 33, nome: 'Hangul handwriting practice book', busca: 'Korean hangul handwriting practice book', fichas: TODAS },
    { id: 34, nome: 'Hangul keyboard stickers', busca: 'Korean keyboard stickers hangul', fichas: TODAS },
    { id: 35, nome: 'Pachinko by Min Jin Lee', busca: 'Pachinko Min Jin Lee paperback', fichas: OBRA },
    { id: 36, nome: 'The Vegetarian by Han Kang', busca: 'The Vegetarian Han Kang', fichas: OBRA },
    { id: 37, nome: 'Solo Leveling, volume 1', busca: 'Solo Leveling Vol 1 manhwa', fichas: OBRA },
    { id: 38, nome: 'Squid Game on Blu-ray', busca: 'Squid Game complete series Blu-ray', fichas: OBRA },
    { id: 39, nome: 'Crash Landing on You on Blu-ray', busca: 'Crash Landing on You Blu-ray', fichas: OBRA },
    { id: 40, nome: 'K-pop room decor, plush blanket', busca: 'kpop room decor plush blanket', fichas: FA },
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
