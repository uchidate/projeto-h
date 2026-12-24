/**
 * Shopee México (afiliado) para visitante do México nas páginas em espanhol.
 * Lista curada de BUSCAS dentro da Shopee, não de produtos: a API de afiliados do México não devolve catálogo para a
 * conta (24/12/2026) e o site bloqueia robôs, então nenhum produto individual foi verificado. Sem preço no bloco.
 * `sub` é o sub id do link, para ver no relatório de conversões qual categoria vende (só letras e números).
 */
export interface ShopeeMxLink { titulo: string; sub: string; url: string }
export type CategoriaMx = 'grupos' | 'belleza' | 'comida' | 'accesorios'
export interface ShopeeMxLinkExtra extends ShopeeMxLink { categoria: CategoriaMx }

export const SHOPEE_MX_LINKS: ShopeeMxLink[] = [
    { titulo: 'Lightsticks de K-pop', sub: 'hhmxlightstick', url: 'https://s.shopee.com.mx/9ARDcekk53' },
    { titulo: 'Álbumes y photocards de K-pop', sub: 'hhmxalbum', url: 'https://s.shopee.com.mx/9fNUDZiq4K' },
    { titulo: 'Peluches de K-pop', sub: 'hhmxpeluche', url: 'https://s.shopee.com.mx/8VBWpQnHS0' },
    { titulo: 'Cuidado de la piel coreano', sub: 'hhmxskincare', url: 'https://s.shopee.com.mx/1qectBCnX5' },
    { titulo: 'Mascarillas faciales coreanas', sub: 'hhmxmascarilla', url: 'https://s.shopee.com.mx/8Ks6d7sS4u' },
    { titulo: 'Protector solar coreano', sub: 'hhmxsolar', url: 'https://s.shopee.com.mx/1LiMIGJ22I' },
    { titulo: 'Maquillaje coreano', sub: 'hhmxmaquillaje', url: 'https://s.shopee.com.mx/9KkdoxoVXf' },
    { titulo: 'Ramen coreano', sub: 'hhmxramen', url: 'https://s.shopee.com.mx/3BA0TdC3LL' },
    { titulo: 'Snacks coreanos', sub: 'hhmxsnacks', url: 'https://s.shopee.com.mx/6Anc390YzV' },
    { titulo: 'Hanbok', sub: 'hhmxhanbok', url: 'https://s.shopee.com.mx/8VBWpQwDWX' },
    { titulo: 'Palillos y vajilla coreana', sub: 'hhmxpalillos', url: 'https://s.shopee.com.mx/4LLxrmC0k5' },
    { titulo: 'Libros para aprender coreano', sub: 'hhmxlibros', url: 'https://s.shopee.com.mx/6fjse42iQt' },
]

/** Mais 50 buscas (24/12/2026): grupos mais ouvidos no México, marcas de beleza coreana, comida e acessórios de fã. */
export const SHOPEE_MX_MAIS: ShopeeMxLinkExtra[] = [
    { categoria: 'grupos', titulo: 'BTS K-pop', sub: 'hhmxgru1', url: 'https://s.shopee.com.mx/8AYgRjenCR' },
    { categoria: 'grupos', titulo: 'BLACKPINK K-pop', sub: 'hhmxgru2', url: 'https://s.shopee.com.mx/8fUx2ecxRm' },
    { categoria: 'grupos', titulo: 'Stray Kids K-pop', sub: 'hhmxgru3', url: 'https://s.shopee.com.mx/AKdB1iWXox' },
    { categoria: 'grupos', titulo: 'ENHYPEN K-pop', sub: 'hhmxgru4', url: 'https://s.shopee.com.mx/8fUx2egsMp' },
    { categoria: 'grupos', titulo: 'aespa K-pop', sub: 'hhmxgru5', url: 'https://s.shopee.com.mx/W9FJeCRmv' },
    { categoria: 'grupos', titulo: 'SEVENTEEN K-pop', sub: 'hhmxgru6', url: 'https://s.shopee.com.mx/BWOv2DZwV' },
    { categoria: 'grupos', titulo: 'MONSTA X K-pop', sub: 'hhmxgru7', url: 'https://s.shopee.com.mx/9pguQncR40' },
    { categoria: 'grupos', titulo: 'TWICE K-pop', sub: 'hhmxgru8', url: 'https://s.shopee.com.mx/AUwbE1emGK' },
    { categoria: 'grupos', titulo: 'TXT K-pop', sub: 'hhmxgru9', url: 'https://s.shopee.com.mx/7Ag9FtrT2v' },
    { categoria: 'grupos', titulo: 'NewJeans K-pop', sub: 'hhmxgru10', url: 'https://s.shopee.com.mx/7Ag9FtqzCW' },
    { categoria: 'grupos', titulo: 'ITZY K-pop', sub: 'hhmxgru11', url: 'https://s.shopee.com.mx/BWOv2I312' },
    { categoria: 'grupos', titulo: 'ATEEZ K-pop', sub: 'hhmxgru12', url: 'https://s.shopee.com.mx/3g6H5T4nAl' },
    { categoria: 'grupos', titulo: '(G)I-DLE K-pop', sub: 'hhmxgru13', url: 'https://s.shopee.com.mx/AAJkpPkNSY' },
    { categoria: 'grupos', titulo: 'Red Velvet K-pop', sub: 'hhmxgru14', url: 'https://s.shopee.com.mx/BWOv2MW4r' },
    { categoria: 'grupos', titulo: 'EXO K-pop', sub: 'hhmxgru15', url: 'https://s.shopee.com.mx/9fNUEUmLom' },
    { categoria: 'grupos', titulo: 'NCT K-pop', sub: 'hhmxgru16', url: 'https://s.shopee.com.mx/115VuZJLQ4' },
    { categoria: 'grupos', titulo: 'TREASURE K-pop', sub: 'hhmxgru17', url: 'https://s.shopee.com.mx/4LLxshB3Ll' },
    { categoria: 'grupos', titulo: 'LE SSERAFIM K-pop', sub: 'hhmxgru18', url: 'https://s.shopee.com.mx/7pvq37xajd' },
    { categoria: 'grupos', titulo: 'ZEROBASEONE K-pop', sub: 'hhmxgru19', url: 'https://s.shopee.com.mx/5LEV4X76oE' },
    { categoria: 'grupos', titulo: 'IVE K-pop', sub: 'hhmxgru20', url: 'https://s.shopee.com.mx/8Ks6e2vLP3' },
    { categoria: 'belleza', titulo: 'COSRX', sub: 'hhmxbel21', url: 'https://s.shopee.com.mx/W9FJePeBH' },
    { categoria: 'belleza', titulo: 'Beauty of Joseon', sub: 'hhmxbel22', url: 'https://s.shopee.com.mx/1W1mVUPl2I' },
    { categoria: 'belleza', titulo: 'Anua', sub: 'hhmxbel23', url: 'https://s.shopee.com.mx/9fNUEUv9Ir' },
    { categoria: 'belleza', titulo: 'Round Lab', sub: 'hhmxbel24', url: 'https://s.shopee.com.mx/50befvCqYJ' },
    { categoria: 'belleza', titulo: 'Laneige', sub: 'hhmxbel25', url: 'https://s.shopee.com.mx/40j7U5GaMk' },
    { categoria: 'belleza', titulo: 'Innisfree', sub: 'hhmxbel26', url: 'https://s.shopee.com.mx/6fjsezAyAd' },
    { categoria: 'belleza', titulo: 'Medicube', sub: 'hhmxbel27', url: 'https://s.shopee.com.mx/6Anc44CsBi' },
    { categoria: 'belleza', titulo: 'Mediheal', sub: 'hhmxbel28', url: 'https://s.shopee.com.mx/5Av4sEGbyr' },
    { categoria: 'belleza', titulo: 'Skin1004', sub: 'hhmxbel29', url: 'https://s.shopee.com.mx/8AYgRk5BvB' },
    { categoria: 'belleza', titulo: 'Etude', sub: 'hhmxbel30', url: 'https://s.shopee.com.mx/8Ks6e34UJm' },
    { categoria: 'belleza', titulo: 'Tirtir', sub: 'hhmxbel31', url: 'https://s.shopee.com.mx/7fcPqpBYwK' },
    { categoria: 'belleza', titulo: 'Rom&nd', sub: 'hhmxbel32', url: 'https://s.shopee.com.mx/6L72GNGZMz' },
    { categoria: 'comida', titulo: 'Buldak ramen', sub: 'hhmxcom33', url: 'https://s.shopee.com.mx/7fcPqpB57U' },
    { categoria: 'comida', titulo: 'Shin Ramyun', sub: 'hhmxcom34', url: 'https://s.shopee.com.mx/3VmqtARQRV' },
    { categoria: 'comida', titulo: 'Kimchi', sub: 'hhmxcom35', url: 'https://s.shopee.com.mx/1W1mVUYyBO' },
    { categoria: 'comida', titulo: 'Gochujang', sub: 'hhmxcom36', url: 'https://s.shopee.com.mx/40j7U5TRJP' },
    { categoria: 'comida', titulo: 'Tteokbokki', sub: 'hhmxcom37', url: 'https://s.shopee.com.mx/70Mj3bIQnd' },
    { categoria: 'comida', titulo: 'Pepero', sub: 'hhmxcom38', url: 'https://s.shopee.com.mx/W9FJeglR7' },
    { categoria: 'comida', titulo: 'Choco Pie coreano', sub: 'hhmxcom39', url: 'https://s.shopee.com.mx/3VmqtAVkvb' },
    { categoria: 'comida', titulo: 'Té coreano', sub: 'hhmxcom40', url: 'https://s.shopee.com.mx/2LatV1aCJH' },
    { categoria: 'comida', titulo: 'Milkis y bebidas coreanas', sub: 'hhmxcom41', url: 'https://s.shopee.com.mx/AKdB1jAD5F' },
    { categoria: 'comida', titulo: 'Alga nori coreana', sub: 'hhmxcom42', url: 'https://s.shopee.com.mx/30qaIFbzRt' },
    { categoria: 'accesorios', titulo: 'Fundas y binders para photocards', sub: 'hhmxacc43', url: 'https://s.shopee.com.mx/9pguQoC2t1' },
    { categoria: 'accesorios', titulo: 'Toploaders', sub: 'hhmxacc44', url: 'https://s.shopee.com.mx/8AYgRkIJzQ' },
    { categoria: 'accesorios', titulo: 'Stickers K-pop', sub: 'hhmxacc45', url: 'https://s.shopee.com.mx/8Ks6e3HpAt' },
    { categoria: 'accesorios', titulo: 'Llaveros K-pop', sub: 'hhmxacc46', url: 'https://s.shopee.com.mx/7Ag9FuQfId' },
    { categoria: 'accesorios', titulo: 'Papelería coreana', sub: 'hhmxacc47', url: 'https://s.shopee.com.mx/5VXvGqX0hQ' },
    { categoria: 'accesorios', titulo: 'Bolsas y mochilas K-pop', sub: 'hhmxacc48', url: 'https://s.shopee.com.mx/2BHTIijdDy' },
    { categoria: 'accesorios', titulo: 'Pósters K-pop', sub: 'hhmxacc49', url: 'https://s.shopee.com.mx/9KkdptHw5q' },
    { categoria: 'accesorios', titulo: 'Lightstick para fans', sub: 'hhmxacc50', url: 'https://s.shopee.com.mx/4qIETcdsXZ' },
]

export const ROTULO_CATEGORIA_MX: Record<CategoriaMx, string> = {
    grupos: 'Grupos de K-pop', belleza: 'Belleza coreana', comida: 'Comida coreana', accesorios: 'Accesorios para fans',
}

const ZONAS_MEXICO = new Set([
    'America/Mexico_City', 'America/Cancun', 'America/Merida', 'America/Monterrey', 'America/Matamoros', 'America/Chihuahua',
    'America/Ciudad_Juarez', 'America/Ojinaga', 'America/Mazatlan', 'America/Hermosillo', 'America/Tijuana', 'America/Bahia_Banderas',
])

/** País se descobre no navegador, nunca no servidor (quebraria o cache da borda). Fuso do México ou idioma `es-MX`. */
export function ehMexico(fuso?: string, idiomas: readonly string[] = []): boolean {
    if (fuso && ZONAS_MEXICO.has(fuso)) return true
    return idiomas.some((l) => /^es-mx$/i.test(l))
}
