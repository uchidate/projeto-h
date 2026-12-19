/**
 * Campos de tradução que uma listagem usa: título, resumo, acf e `stale` do idioma da página.
 * Sem isso o WP devolve es+en+ja inteiros (com `content` e SEO), que eram ~70% do peso de /groups, /artists
 * e /productions. Páginas de ficha (por slug) e o sitemap continuam pedindo `translations` completo.
 */
export function camposDeTraducaoDaListagem(locale: string): string {
    return ['title', 'excerpt', 'acf', 'stale'].map((campo) => `translations.${locale}.${campo}`).join(',')
}
