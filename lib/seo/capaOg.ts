/**
 * Capa limpa como og:image (Discover, 2027-01).
 *
 * O Google Discover mostra a imagem grande só quando ela tem 1200 px ou mais de largura, e
 * prefere foto sem texto por cima. Quando a capa do WordPress já tem essa largura, ela vai
 * direto no og:image; as menores seguem com o cartão gerado em /api/og, que reforça a imagem
 * para 1200x630.
 */
export const LARGURA_MINIMA_DISCOVER = 1200

/** O WordPress devolve a mídia no domínio sem www, que responde 301 para o www: entrega já a URL canônica. */
function urlCanonica(url: string): string {
    return url.replace(/^https?:\/\/hallyuhub\.com\.br\//, 'https://www.hallyuhub.com.br/')
}

type MidiaDestaque = {
    source_url?: string
    media_details?: { width?: number; height?: number }
}

export type CapaOg = { url: string; width: number; height: number }

export function capaLimpaParaOg(embedded: { 'wp:featuredmedia'?: MidiaDestaque[] } | undefined): CapaOg | null {
    const media = embedded?.['wp:featuredmedia']?.[0]
    const width = media?.media_details?.width
    const height = media?.media_details?.height
    if (!media?.source_url || !width || !height) return null
    if (width < LARGURA_MINIMA_DISCOVER) return null
    return { url: urlCanonica(media.source_url), width, height }
}
