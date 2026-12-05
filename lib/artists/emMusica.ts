/** Lançamento sem a lista de faixas: o player do Spotify já a mostra. */
export type Lancamento = {
    id: string
    title: string
    type: 'ALBUM' | 'EP' | 'SINGLE' | 'COMPILATION'
    releaseYear: number | null
    coverUrl: string | null
    spotifyUrl: string
    /** Artigo de álbum do site que cobre este lançamento (quando existe). */
    articleHref?: string
}
export type MomentoDoAno = { ano: number; titulo: string; fala?: string; quem?: string }
export type PremioDoAno = { ano: number; categoria: string; obra?: string; evento?: string }

const MIN_LANCAMENTOS = 4

export function lancamentosDe(albuns: Lancamento[]): Lancamento[] {
    return albuns
        .map(({ id, title, type, releaseYear, coverUrl, spotifyUrl, articleHref }) => ({ id, title, type, releaseYear, coverUrl, spotifyUrl, articleHref }))
        .sort((a, b) => (b.releaseYear ?? 0) - (a.releaseYear ?? 0))
}

export function temCarreiraEmMusica(lancamentos: Lancamento[]): boolean {
    return lancamentos.length >= MIN_LANCAMENTOS && new Set(lancamentos.map(l => l.releaseYear).filter(Boolean)).size >= 2
}

/** Só endereço de álbum ou faixa do próprio Spotify vira player; o resto segue como link. */
export function enderecoDoPlayer(spotifyUrl: string): string | null {
    const m = spotifyUrl.match(/^https:\/\/open\.spotify\.com\/(?:intl-[a-z]+\/)?(album|track)\/([A-Za-z0-9]+)/)
    return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}` : null
}

/**
 * A ficha abre pelas obras quando o 1º papel cadastrado é atuar — a não ser que a pessoa esteja num grupo,
 * cante e tenha carreira solo de verdade. A ordem dos papéis no cadastro erra: em 2026-12-05, Lisa vinha como
 * "atriz" e a música dela ia para o fim da página.
 */
export function abrePelasObras(papeis: readonly string[] | undefined, temGrupo: boolean, lancamentos: Lancamento[]): boolean {
    if (papeis?.[0] !== 'actor') return false
    const canta = papeis.includes('singer') || papeis.includes('rapper')
    return !(canta && temGrupo && temCarreiraEmMusica(lancamentos))
}
