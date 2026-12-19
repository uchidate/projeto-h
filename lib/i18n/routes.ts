import { DEFAULT_LOCALE, type Locale } from './config'

/**
 * Registro único dos caminhos por idioma — ver D3 em docs/I18N-ARQUITETURA.md.
 *
 * Escopo inicial do inglês: fichas de artista, grupo e produção, suas listagens
 * e a home. Rota fora deste registro não tem versão em outro idioma.
 */
export const ROUTES = {
    home: { pt: '/', en: '/' },
    artists: { pt: '/artists', en: '/artists' },
    artist: { pt: '/artists/[slug]', en: '/artists/[slug]' },
    groups: { pt: '/groups', en: '/groups' },
    group: { pt: '/groups/[slug]', en: '/groups/[slug]' },
    productions: { pt: '/productions', en: '/productions' },
    production: { pt: '/productions/[slug]', en: '/productions/[slug]' },
    blog: { pt: '/blog', en: '/blog' },
    agencies: { pt: '/agencies', en: '/agencies' },
    companies: { pt: '/empresas', en: '/companies' },
    foods: { pt: '/comidas', en: '/foods' },
    guides: { pt: '/guias', en: '/guides' },
    guide: { pt: '/guias/[slug]', en: '/guides/[slug]' },
    post: { pt: '/blog/[slug]', en: '/blog/[slug]' },
    fandoms: { pt: '/fandoms', en: '/fandoms' },
    fandom: { pt: '/fandoms/[slug]', en: '/fandoms/[slug]' },
    positions: { pt: '/positions', en: '/positions' },
    position: { pt: '/positions/[position]', en: '/positions/[position]' },
    quiz: { pt: '/quiz', en: '/quiz' },
    quizCategory: { pt: '/quiz/[categoria]', en: '/quiz/[category]' },
    birthdays: { pt: '/artists/birthdays', en: '/artists/birthdays' },
    trending: { pt: '/trending', en: '/trending' },
    calendar: { pt: '/calendario', en: '/calendar' },
    search: { pt: '/search', en: '/search' },
    cultura101: { pt: '/cultura-coreana-101', en: '/korean-culture-101' },
    agency: { pt: '/agencies/[slug]', en: '/agencies/[slug]' },
    companyGroup: { pt: '/empresas/grupo/[slug]', en: '/companies/group/[slug]' },
    company: { pt: '/empresas/[slug]', en: '/companies/[slug]' },
    food: { pt: '/comidas/[slug]', en: '/foods/[slug]' },
    about: { pt: '/about', en: '/about' },
    contact: { pt: '/contato', en: '/contact' },
    ethics: { pt: '/ethics', en: '/ethics' },
    editorialStandards: { pt: '/editorial-standards', en: '/editorial-standards' },
    corrections: { pt: '/corrections', en: '/corrections' },
    login: { pt: '/entrar', en: '/sign-in' },
    signup: { pt: '/cadastro', en: '/sign-up' },
    profile: { pt: '/perfil', en: '/profile' },
    myLists: { pt: '/minhas-listas', en: '/my-lists' },
    dashboard: { pt: '/dashboard', en: '/dashboard' },
    achievements: { pt: '/conquistas', en: '/achievements' },
    privacy: { pt: '/privacidade', en: '/privacy' },
    terms: { pt: '/termos', en: '/terms' },
    loja: { pt: '/loja', en: '/loja' },
} as const satisfies Record<string, { pt: string; en: string } & Partial<Record<Locale, string>>>

type Rota = { pt: string; en: string } & Partial<Record<Locale, string>>

/** Caminho da rota no idioma. Idioma sem caminho próprio herda o do inglês (o nome da pasta em `app/[locale]`). */
export function caminhoDe(rota: Rota, locale: Locale): string {
    return rota[locale] ?? rota.en
}

export type RouteName = keyof typeof ROUTES

/** Caminho sem prefixo de idioma → caminho em português (`/sign-in` → `/entrar`). Rotas com o mesmo caminho nos dois idiomas ficam de fora. */
export function caminhoPtDe(locale: Locale): Record<string, string> {
    return Object.fromEntries(
        Object.values(ROUTES).filter((r) => caminhoDe(r, locale) !== r.pt).map((r) => [caminhoDe(r, locale), r.pt]),
    )
}

type ParamsOf<P extends string> = P extends `${string}[${infer K}]${infer Rest}`
    ? { [key in K]: string } & ParamsOf<Rest>
    : unknown

type RouteParams<R extends RouteName> = ParamsOf<(typeof ROUTES)[R]['pt']>

/** Caminho público da rota no idioma, já com prefixo (`/en/...`) quando não é PT. */
export function href<R extends RouteName>(
    route: R,
    ...[params, locale = DEFAULT_LOCALE]: keyof RouteParams<R> extends never
        ? [params?: undefined, locale?: Locale]
        : [params: RouteParams<R>, locale?: Locale]
): string {
    const pattern: string = caminhoDe(ROUTES[route], locale)
    const path = pattern.replace(/\[([^\]]+)\]/g, (_, key: string) => {
        const value = (params as Record<string, string> | undefined)?.[key]
        if (!value) throw new Error(`href('${route}'): parâmetro "${key}" ausente`)
        return encodeURIComponent(value)
    })
    // A home em português continua em `/`; todo o resto leva o prefixo do idioma, inclusive `/pt`.
    if (locale === DEFAULT_LOCALE && path === '/') return path
    return path === '/' ? `/${locale}` : `/${locale}${path}`
}
