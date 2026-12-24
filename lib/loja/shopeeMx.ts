/**
 * Shopee México (afiliado) para visitante do México nas páginas em espanhol.
 * Lista curada de BUSCAS dentro da Shopee, não de produtos: a API de afiliados do México não devolve catálogo para a
 * conta (24/12/2026) e o site bloqueia robôs, então nenhum produto individual foi verificado. Sem preço no bloco.
 * `sub` é o sub id do link, para ver no relatório de conversões qual categoria vende (só letras e números).
 */
export interface ShopeeMxLink { titulo: string; sub: string; url: string }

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

const ZONAS_MEXICO = new Set([
    'America/Mexico_City', 'America/Cancun', 'America/Merida', 'America/Monterrey', 'America/Matamoros', 'America/Chihuahua',
    'America/Ciudad_Juarez', 'America/Ojinaga', 'America/Mazatlan', 'America/Hermosillo', 'America/Tijuana', 'America/Bahia_Banderas',
])

/** País se descobre no navegador, nunca no servidor (quebraria o cache da borda). Fuso do México ou idioma `es-MX`. */
export function ehMexico(fuso?: string, idiomas: readonly string[] = []): boolean {
    if (fuso && ZONAS_MEXICO.has(fuso)) return true
    return idiomas.some((l) => /^es-mx$/i.test(l))
}
