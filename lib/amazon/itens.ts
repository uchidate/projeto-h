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

    // Light sticks de outros grupos (só busca: o anúncio oficial muda de vendedor e some do estoque com frequência)
    { id: 41, categoria: 'Light stick', nome: 'ATEEZ official light stick', busca: 'ATEEZ official light stick', fichas: FA, grupos: ['ateez'] },
    { id: 42, categoria: 'Light stick', nome: 'TXT official light stick', busca: 'TXT Tomorrow X Together official light stick', fichas: FA, grupos: ['txt'] },
    { id: 43, categoria: 'Light stick', nome: 'NCT 127 official light stick', busca: 'NCT 127 official light stick', fichas: FA, grupos: ['nct-127'] },
    { id: 44, categoria: 'Light stick', nome: 'Red Velvet official light stick', busca: 'Red Velvet official light stick', fichas: FA, grupos: ['red-velvet'] },
    { id: 45, categoria: 'Light stick', nome: 'ITZY official light stick', busca: 'ITZY official light stick', fichas: FA, grupos: ['itzy'] },
    { id: 46, categoria: 'Light stick', nome: 'aespa official light stick', busca: 'aespa official light stick', fichas: FA, grupos: ['aespa'] },
    { id: 47, categoria: 'Light stick', nome: 'IVE official light stick', busca: 'IVE official light stick', fichas: FA, grupos: ['ive'] },
    { id: 48, categoria: 'Light stick', nome: 'LE SSERAFIM official light stick', busca: 'LE SSERAFIM official light stick', fichas: FA, grupos: ['le-sserafim'] },
    { id: 49, categoria: 'Light stick', nome: 'NewJeans official light stick', busca: 'NewJeans official light stick', fichas: FA, grupos: ['newjeans'] },
    { id: 50, categoria: 'Light stick', nome: 'EXO official light stick', busca: 'EXO official light stick', fichas: FA, grupos: ['exo'] },
    { id: 51, categoria: 'Light stick', nome: 'SHINee official light stick', busca: 'SHINee official light stick', fichas: FA, grupos: ['shinee'] },
    { id: 52, categoria: 'Light stick', nome: 'RIIZE official light stick', busca: 'RIIZE official light stick', fichas: FA, grupos: ['riize'] },
    { id: 53, categoria: 'Light stick', nome: 'NMIXX official light stick', busca: 'NMIXX official light stick', fichas: FA, grupos: ['nmixx'] },

    // Álbuns: um por grupo, mais um geral
    { id: 54, categoria: 'Albums', nome: 'BTS albums', busca: 'BTS album CD', fichas: FA, grupos: ['bts'] },
    { id: 55, categoria: 'Albums', nome: 'BLACKPINK albums', busca: 'BLACKPINK album CD', fichas: FA, grupos: ['blackpink'] },
    { id: 56, categoria: 'Albums', nome: 'Stray Kids albums', busca: 'Stray Kids album CD', fichas: FA, grupos: ['stray-kids'] },
    { id: 57, categoria: 'Albums', nome: 'TWICE albums', busca: 'TWICE album CD', fichas: FA, grupos: ['twice'] },
    { id: 58, categoria: 'Albums', nome: 'SEVENTEEN albums', busca: 'SEVENTEEN album CD', fichas: FA, grupos: ['seventeen'] },
    { id: 59, categoria: 'Albums', nome: 'ENHYPEN albums', busca: 'ENHYPEN album CD', fichas: FA, grupos: ['enhypen'] },
    { id: 60, categoria: 'Albums', nome: 'NewJeans albums', busca: 'NewJeans album', fichas: FA, grupos: ['newjeans'] },
    { id: 61, categoria: 'Albums', nome: 'aespa albums', busca: 'aespa album CD', fichas: FA, grupos: ['aespa'] },
    { id: 62, categoria: 'Albums', nome: 'IVE albums', busca: 'IVE album CD', fichas: FA, grupos: ['ive'] },
    { id: 63, categoria: 'Albums', nome: 'LE SSERAFIM albums', busca: 'LE SSERAFIM album CD', fichas: FA, grupos: ['le-sserafim'] },
    { id: 64, categoria: 'Albums', nome: 'ATEEZ albums', busca: 'ATEEZ album CD', fichas: FA, grupos: ['ateez'] },
    { id: 65, categoria: 'Albums', nome: 'TXT albums', busca: 'TXT Tomorrow X Together album CD', fichas: FA, grupos: ['txt'] },
    { id: 66, categoria: 'Albums', nome: 'K-pop albums, new releases', busca: 'kpop album new release', fichas: FA },

    // Acessórios de fã
    { id: 67, categoria: 'Fan gear', nome: 'Light stick carrying case', busca: 'kpop lightstick carrying bag case', fichas: FA },
    { id: 68, categoria: 'Fan gear', nome: 'Fan slogan banner kit', busca: 'kpop fan support slogan banner', fichas: FA },
    { id: 69, categoria: 'Fan gear', nome: 'Photocard holder keychain', busca: 'photocard holder keychain kpop', fichas: FA },
    { id: 70, categoria: 'Fan gear', nome: 'Deco stickers for photocards and journals', busca: 'kpop deco stickers photocard journal', fichas: FA },

    // K-beauty
    { id: 71, categoria: 'K-beauty', nome: 'SKIN1004 Madagascar Centella Ampoule', busca: 'SKIN1004 Madagascar Centella Ampoule', fichas: TODAS },
    { id: 72, categoria: 'K-beauty', nome: 'Torriden DIVE-IN Hyaluronic Acid Serum', busca: 'Torriden DIVE-IN serum hyaluronic acid', fichas: TODAS },
    { id: 73, categoria: 'K-beauty', nome: 'Biodance Bio-Collagen Real Deep Mask', busca: 'Biodance Bio-Collagen Real Deep Mask', fichas: TODAS },
    { id: 74, categoria: 'K-beauty', nome: 'Dr.Jart+ Cicapair Tiger Grass cream', busca: 'Dr.Jart Cicapair Tiger Grass cream', fichas: TODAS },
    { id: 75, categoria: 'K-beauty', nome: 'Innisfree Green Tea Seed Serum', busca: 'Innisfree Green Tea Seed Hyaluronic serum', fichas: TODAS },
    { id: 76, categoria: 'K-beauty', nome: 'rom&nd Juicy Lasting Tint', busca: 'romand Juicy Lasting Tint', fichas: TODAS },
    { id: 77, categoria: 'K-beauty', nome: 'Peripera Ink Velvet lip tint', busca: 'Peripera Ink Velvet lip tint', fichas: TODAS },
    { id: 78, categoria: 'K-beauty', nome: 'Korean hair essence and hair oil', busca: 'Korean hair essence oil Mise en Scene', fichas: TODAS },

    // Comida e bebida
    { id: 79, categoria: 'Korean food', nome: 'Korean roasted seaweed snacks', busca: 'Korean roasted seaweed snack', fichas: OBRA },
    { id: 80, categoria: 'Korean food', nome: 'Maxim Mocha Gold coffee mix', busca: 'Maxim Mocha Gold coffee mix', fichas: OBRA },
    { id: 81, categoria: 'Korean food', nome: 'Yuja citron tea', busca: 'Korean yuja citron tea', fichas: OBRA },
    { id: 82, categoria: 'Korean food', nome: 'Sweet potato glass noodles (japchae)', busca: 'Korean sweet potato glass noodles japchae', fichas: OBRA },
    { id: 83, categoria: 'Korean food', nome: 'Gochugaru, Korean chili flakes', busca: 'gochugaru Korean chili flakes', fichas: OBRA },
    { id: 84, categoria: 'Korean food', nome: 'Banana milk and Korean drinks', busca: 'Korean banana milk', fichas: OBRA },

    // Cozinha
    { id: 85, categoria: 'Kitchen', nome: 'Cuckoo rice cooker', busca: 'Cuckoo rice cooker', fichas: OBRA },
    { id: 86, categoria: 'Kitchen', nome: 'Korean ramen pot', busca: 'Korean ramen cooking pot yellow aluminum', fichas: OBRA },

    // Livros
    { id: 87, categoria: 'Books', nome: 'Almond by Won-pyung Sohn', busca: 'Almond Won-pyung Sohn', fichas: OBRA },
    { id: 88, categoria: 'Books', nome: 'Kim Jiyoung, Born 1982', busca: 'Kim Jiyoung Born 1982 Cho Nam-Joo', fichas: OBRA },
    { id: 89, categoria: 'Books', nome: 'I Want to Die but I Want to Eat Tteokbokki', busca: 'I Want to Die but I Want to Eat Tteokbokki Baek Sehee', fichas: OBRA },
    { id: 90, categoria: 'Books', nome: 'Tower of God, volume 1', busca: 'Tower of God Volume 1 webtoon', fichas: OBRA },
    { id: 91, categoria: 'Books', nome: "Omniscient Reader's Viewpoint, volume 1", busca: "Omniscient Reader's Viewpoint Vol 1", fichas: OBRA },

    // Cinema coreano
    { id: 92, categoria: 'K-drama', nome: 'Parasite on Blu-ray', busca: 'Parasite Bong Joon-ho Blu-ray', fichas: OBRA },
    { id: 93, categoria: 'K-drama', nome: 'Train to Busan on Blu-ray', busca: 'Train to Busan Blu-ray', fichas: OBRA },
    { id: 94, categoria: 'K-drama', nome: 'Oldboy on Blu-ray', busca: 'Oldboy Park Chan-wook Blu-ray', fichas: OBRA },

    // Aprender coreano
    { id: 95, categoria: 'Learn Korean', nome: 'Korean Grammar in Use, Beginning', busca: 'Korean Grammar in Use Beginning', fichas: TODAS },
    { id: 96, categoria: 'Learn Korean', nome: 'Korean vocabulary flashcards', busca: 'Korean vocabulary flashcards TOPIK', fichas: TODAS },
    { id: 97, categoria: 'Learn Korean', nome: 'Korean gel pens and stationery', busca: 'Korean stationery gel pen Monami', fichas: TODAS },
]

/** Ordem das categorias na página da loja. Categoria nova que não esteja aqui vai para o fim. */
const ORDEM_DAS_CATEGORIAS = ['Light stick', 'Albums', 'Photocards', 'Fan gear', 'K-beauty', 'Korean food', 'Kitchen', 'Learn Korean', 'Books', 'K-drama']

/** Todos os itens agrupados por categoria, na ordem da loja. Os de grupo específico (light stick, álbum) ficam juntos pelo nome. */
export function itensPorCategoria(itens: readonly ItemAmazon[] = ITENS_AMAZON): { categoria: string; itens: ItemAmazon[] }[] {
    const mapa = new Map<string, ItemAmazon[]>()
    for (const item of itens) mapa.set(item.categoria, [...(mapa.get(item.categoria) ?? []), item])
    const peso = (c: string) => { const i = ORDEM_DAS_CATEGORIAS.indexOf(c); return i === -1 ? ORDEM_DAS_CATEGORIAS.length : i }
    return [...mapa.entries()]
        .sort((a, b) => peso(a[0]) - peso(b[0]))
        .map(([categoria, lista]) => ({ categoria, itens: lista }))
}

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
