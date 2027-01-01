import type { HubProps } from './tipos'
import { getHubDimension, textoDoGuia } from './comum'
import { urlPublica } from '@/lib/i18n/url-publica'
import { SITE_URL } from '@/lib/constants/site'

/**
 * Tudo o que a página do guia calcula a partir dos dados: dimensão do guia, filtros ativos, links e blocos de texto.
 * Sem JSX e sem hooks; as seções só leem o resultado.
 */
export function montarHub(p: HubProps) {
    const { hub, relatedHubs, itensBusca = [], productions, destaques = [], artists, groups, total, blogPosts = [], lojaMeio, quiz, abertura, semLista = false, introDepois = false, listaTitulo, rotulo, siteUrl = SITE_URL, genreMap: _genreMap = {}, page = 1, totalPages = 1, activeFilters = {} } = p
    const { genre: activeGenre = '', platform: activePlatform = '', network: activeNetwork = '', type: activeType = '', year: activeYear = '' } = activeFilters


    const dimension = getHubDimension(hub)
    const baseUrl = `/guias/${hub.slug}`

    function buildHref(overrides: Record<string, string>): string {
        const p = new URLSearchParams()
        if (activeYear     ) p.set('year',     activeYear)
        if (activePlatform ) p.set('platform', activePlatform)
        if (activeGenre    ) p.set('genre',    activeGenre)
        if (activeNetwork  ) p.set('network',  activeNetwork)
        if (activeType     ) p.set('type',     activeType)
        // Apply overrides (empty string = remove)
        for (const [k, v] of Object.entries(overrides)) {
            if (v) p.set(k, v); else p.delete(k)
        }
        // Changing a filter resets page
        p.delete('page')
        const qs = p.toString()
        return qs ? `${baseUrl}?${qs}` : baseUrl
    }

    function buildPageHref(p: number): string {
        const params = new URLSearchParams()
        if (activeYear     ) params.set('year',     activeYear)
        if (activePlatform ) params.set('platform', activePlatform)
        if (activeGenre    ) params.set('genre',    activeGenre)
        if (activeNetwork  ) params.set('network',  activeNetwork)
        if (activeType     ) params.set('type',     activeType)
        if (p > 1) params.set('page', String(p))
        const qs = params.toString()
        return qs ? `${baseUrl}?${qs}` : baseUrl
    }

    const showYear     = hub.kind === 'productions' && dimension !== 'year'
    const showPlatform = hub.kind === 'productions' && dimension !== 'platform'
    const showType     = hub.kind === 'productions'
    const hasFilters   = showYear || showPlatform || showType

    const tipoFoiEscolhido = !!activeType && activeType !== hub.filter.type
    const hasActiveFilter = !!(activeGenre || activePlatform || activeNetwork || tipoFoiEscolhido || activeYear)

    const displayCount = productions?.length ?? artists?.length ?? groups?.length ?? 0

    const canonical = urlPublica(`/guias/${hub.slug}`)
    // Guia de um artista: a ficha vem primeiro e o texto de apoio depois dela.
    const soloGuia = introDepois
    const introBloco = textoDoGuia(hub.intro).length > 0 && (
        <div className="grid gap-3 border-b border-border pb-6 text-sm leading-7 text-muted md:grid-cols-2">
            {textoDoGuia(hub.intro).map((p, i) => <p key={i}>{p}</p>)}
        </div>
    )
    // Guia de lista: o texto de apoio sobe para o topo (uma leitura só) em vez de repetir a descrição e abrir outro bloco abaixo.
    const textoNoTopo = !soloGuia && textoDoGuia(hub.intro).length > 0
    const kindLabel = hub.kind === 'productions' ? 'produções' : hub.kind === 'artists' ? 'artistas' : 'grupos'

    const allItems = [
        ...(productions ?? []).map(p => ({ id: p.id, name: p.title.rendered, url: urlPublica(`/productions/${p.slug}`) })),
        ...(artists ?? []).map(a => ({ id: a.id, name: a.title.rendered, url: urlPublica(`/artists/${a.slug}`) })),
        ...(groups ?? []).map(g => ({ id: g.id, name: g.title.rendered, url: urlPublica(`/groups/${g.slug}`) })),
    ]
    return { ...p, abertura, activeFilters, activeGenre, activeNetwork, activePlatform, activeType, activeYear, allItems, artists, baseUrl, blogPosts, buildHref, buildPageHref, canonical, destaques, dimension, displayCount, groups, hasActiveFilter, hasFilters, hub, introBloco, introDepois, itensBusca, kindLabel, listaTitulo, lojaMeio, page, productions, quiz, relatedHubs, rotulo, semLista, showPlatform, showType, showYear, siteUrl, soloGuia, textoNoTopo, tipoFoiEscolhido, total, totalPages }
}

export type Hub = ReturnType<typeof montarHub>
