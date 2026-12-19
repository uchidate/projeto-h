/**
 * Embeds de redes sociais no texto (X, Instagram, TikTok).
 *
 * O artigo traz o código oficial de cada rede (`blockquote` com link), dentro de
 * `<figure class="oc-social">`. Sem script, o leitor (e o Google) vê a citação com o link;
 * o componente `EmbedsSociais` carrega o script da rede só quando o post chega perto da tela.
 */
export type RedeSocial = 'x' | 'instagram' | 'tiktok'

export const SCRIPT_DA_REDE: Record<RedeSocial, string> = {
    x: 'https://platform.twitter.com/widgets.js',
    instagram: 'https://www.instagram.com/embed.js',
    tiktok: 'https://www.tiktok.com/embed.js',
}

/** Rede de um link de post; `null` para qualquer outro endereço (nunca carrega script de domínio estranho). */
export function redeDoLink(url: string): RedeSocial | null {
    let u: URL
    try { u = new URL(url) } catch { return null }
    if (u.protocol !== 'https:') return null
    const host = u.hostname.replace(/^www\./, '')
    if (host === 'x.com' || host === 'twitter.com') return /\/status\/\d+/.test(u.pathname) ? 'x' : null
    if (host === 'instagram.com') return /^\/(p|reel|tv)\/[\w-]+/.test(u.pathname) ? 'instagram' : null
    if (host === 'tiktok.com') return /\/video\/\d+/.test(u.pathname) ? 'tiktok' : null
    return null
}

/**
 * Código de um Reel do Instagram (`/reel/CODIGO/`), ou null para post comum, TV e qualquer outro endereço.
 * O Reel é montado por nós como iframe de altura calculada: o `embed.js` do Instagram dimensiona o Reel pela
 * mensagem que o iframe manda de volta, e quando ela falha ou chega errada o vídeo aparece cortado (18/12/2026).
 */
export function codigoDoReel(url: string): string | null {
    if (redeDoLink(url) !== 'instagram') return null
    return /^\/reel\/([\w-]+)/.exec(new URL(url).pathname)?.[1] ?? null
}

/** Endereço do iframe oficial de embed de um Reel. */
export function urlDoEmbedDoReel(codigo: string): string {
    return `https://www.instagram.com/reel/${codigo}/embed/`
}
