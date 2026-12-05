import { DEFAULT_LOCALE, LOCALES } from '@/lib/i18n/idiomas.mjs'

/**
 * Tipo da página a partir do caminho.
 *
 * Métrica por URL exata espalha o sinal em milhares de linhas (cada artigo,
 * cada ficha) e nenhuma tem volume para conclusão. Agrupar por TIPO responde o
 * que decide: "fichas de artista estão lentas", "listagem do blog segura menos".
 */
const TIPOS: Array<[RegExp, string]> = [
    [/^\/$/, 'home'],
    [/^\/blog\/[^/]+/, 'artigo'],
    [/^\/blog\/?$/, 'listagem-blog'],
    [/^\/productions\/[^/]+/, 'ficha-producao'],
    [/^\/productions\/?$/, 'listagem-producoes'],
    [/^\/artists\/[^/]+/, 'ficha-artista'],
    [/^\/artists\/?$/, 'listagem-artistas'],
    [/^\/groups\/[^/]+/, 'ficha-grupo'],
    [/^\/groups\/?$/, 'listagem-grupos'],
    [/^\/guias(\/|$)/, 'guia'],
    [/^\/search(\/|$)/, 'busca'],
    [/^\/quiz(\/|$)/, 'quiz'],
    [/^\/(entrar|cadastro)(\/|$)/, 'conta'],
    [/^\/(dashboard|perfil|minhas-listas|conquistas)(\/|$)/, 'area-logada'],
]

/** `/en/artists/x` é uma ficha de artista como `/artists/x`; o idioma continua no caminho do evento. */
const PREFIXO_DE_IDIOMA = new RegExp(`^/(${LOCALES.filter(l => l !== DEFAULT_LOCALE).join('|')})(?=/|$)`)

export function tipoDePagina(caminho: string): string {
    const semIdioma = caminho.replace(PREFIXO_DE_IDIOMA, '') || '/'
    for (const [padrao, tipo] of TIPOS) if (padrao.test(semIdioma)) return tipo
    return 'outra'
}
