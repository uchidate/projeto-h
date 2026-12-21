/**
 * Content Security Policy — em modo REPORT-ONLY.
 *
 * ── Por que report-only e não enforcing ─────────────────────────────────────
 *
 * O site é monetizado por AdSense, e o AdSense injeta domínios dinamicamente:
 * a lista muda conforme o anúncio servido, o país e o leilão. Publicar uma CSP
 * que bloqueia de verdade, sem dados, derruba receita em silêncio — o anúncio
 * simplesmente não aparece, ninguém vê erro, e a queda só é notada no extrato
 * do fim do mês.
 *
 * Report-only reporta a violação e não bloqueia nada. Depois de uma semana de
 * dados reais, as origens que faltarem entram na lista e a política vira
 * enforcing com confiança.
 *
 * ── De onde saiu esta lista ─────────────────────────────────────────────────
 *
 * Não foi copiada de tutorial: foi medida em 2026-09-11 com um navegador real,
 * viewport de celular e CONSENTIMENTO CONCEDIDO, em quatro tipos de página
 * (home, artigo, artista, listagem). Sem consentimento o AdSense personalizado
 * nem carrega, e a política sairia sem justamente as origens que mais importam.
 *
 * ── O que ainda incomoda ────────────────────────────────────────────────────
 *
 * `'unsafe-inline'` em script-src enfraquece bastante a proteção, e está aqui
 * porque o Next.js injeta scripts inline de hidratação e o gtag injeta o dele.
 * A saída correta é nonce por requisição, o que exige middleware e renderização
 * dinâmica — troca cara num site que vive de ISR. Fica registrado como o
 * próximo passo, não como esquecimento.
 */

const GOOGLE_ADS = [
    'https://pagead2.googlesyndication.com',
    'https://googleads.g.doubleclick.net',
    'https://tpc.googlesyndication.com',
    'https://ep1.adtrafficquality.google',
    'https://ep2.adtrafficquality.google',
    'https://fundingchoicesmessages.google.com',
]

const DIRETIVAS = {
    'default-src': ["'self'"],

    // 'unsafe-inline': hidratação do Next.js e o snippet do gtag. Ver acima.
    'script-src': [
        "'self'",
        "'unsafe-inline'",
        // O AdSense avalia código em runtime; sem isto o anúncio não renderiza.
        "'unsafe-eval'",
        'https://www.googletagmanager.com',
        'https://static.cloudflareinsights.com',
        // Microsoft Clarity: a CSP em modo relatório já acusou esses dois hosts (2026-11-29).
        'https://www.clarity.ms',
        'https://scripts.clarity.ms',
        ...GOOGLE_ADS,
        // Script do próprio widget que monta o card de X/Instagram/TikTok
        // dentro do iframe liberado acima em frame-src; sem isto o iframe
        // carrega mas fica em branco.
        'https://platform.twitter.com',
        'https://www.instagram.com',
        'https://www.tiktok.com',
        // iFrame API do player do Spotify (play/pausa dos players do artigo).
        'https://open.spotify.com',
        'https://embed-cdn.spotifycdn.com',
    ],

    // Tailwind e componentes injetam estilo inline; nonce em estilo tem o mesmo
    // custo de renderização dinâmica que em script.
    'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],

    // data: e blob: cobrem as imagens OG geradas em runtime e os placeholders
    // desfocados do next/image.
    'img-src': [
        "'self'",
        'data:',
        'blob:',
        'https://www.google.com',
        'https://www.google.com.br',
        'https://csi.gstatic.com',
        'https://c.clarity.ms',
        // Capa da faixa na barra do player (oEmbed do Spotify).
        'https://image-cdn-ak.spotifycdn.com',
        'https://i.scdn.co',
        // Pôsteres de produção e fotos da loja carregados direto, sem passar
        // pelo otimizador (o Firefox já reportou esses três em 2026-11-07).
        'https://image.tmdb.org',
        'https://down-br.img.susercontent.com',
        'https://http2.mlstatic.com',
        // Fotos de licença livre nos especiais por assunto, servidas pela própria Wikimedia.
        'https://upload.wikimedia.org',
        'https://thumb.wikimedia.org',
        ...GOOGLE_ADS,
    ],

    'connect-src': [
        "'self'",
        'https://analytics.google.com',
        // O GA4 envia para um endpoint regional (region1.analytics.google.com, acusado em 2026-11-29).
        'https://region1.analytics.google.com',
        'https://b.clarity.ms',
        'https://l.clarity.ms',
        'https://www.clarity.ms',
        'https://www.google.com',
        'https://stats.g.doubleclick.net',
        'https://csi.gstatic.com',
        // Sentry: o erro do cliente precisa sair, senão a CSP cega justamente o
        // canal que avisaria que ela quebrou alguma coisa.
        'https://o4511617127743488.ingest.de.sentry.io',
        // oEmbed do Spotify: capa da faixa na barra do player.
        'https://open.spotify.com',
        ...GOOGLE_ADS,
    ],

    // Iframes de anúncio, o desafio do reCAPTCHA e os embeds que o próprio
    // conteúdo do site produz: vídeo do YouTube (youtubeEmbedHtml, sempre via
    // -nocookie), player do Spotify (spotifyBlockHtml) e os embeds ricos de
    // X/Instagram/TikTok (socialEmbedHtml, WP core/embed) — ver
    // ops/dashboard/src/lib/draftContent.ts. Sem estes, o dia em que esta CSP
    // virar enforcing bloqueia em silêncio todo vídeo/post embedado do blog,
    // do jeito que 'unsafe-inline' em script-src evita bloquear a hidratação.
    'frame-src': [
        'https://www.google.com',
        ...GOOGLE_ADS,
        'https://www.youtube-nocookie.com',
        'https://open.spotify.com',
        'https://platform.twitter.com',
        'https://twitter.com',
        'https://x.com',
        'https://www.instagram.com',
        'https://www.tiktok.com',
    ],

    // Ninguém pode nos colocar em iframe. Duplica o X-Frame-Options de
    // propósito: aquele é legado e não cobre navegador moderno com a mesma
    // precisão.
    'frame-ancestors': ["'none'"],

    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'object-src': ["'none'"],
}

/** Endpoint que recebe as violações. Ver app/api/csp-report/route.ts. */
const DESTINO_RELATORIO = '/api/csp-report'

export function buildCsp() {
    const partes = Object.entries(DIRETIVAS).map(
        ([diretiva, valores]) => `${diretiva} ${valores.join(' ')}`,
    )
    // report-uri é obsoleto e report-to é o substituto, mas o suporte a
    // report-to ainda é irregular entre navegadores. Os dois juntos garantem
    // que a violação chegue — e é o dado que decide o próximo passo.
    partes.push(`report-uri ${DESTINO_RELATORIO}`)
    partes.push("report-to csp")
    return partes.join('; ')
}

/**
 * Política que BLOQUEIA de verdade, só com diretivas que não tocam em anúncio,
 * script nem embed: ninguém põe o site em iframe, plugin não carrega e `<base>`
 * injetado não redireciona os links relativos. Medido em 2026-12-21: zero
 * violação dessas três no relatório de 24 h.
 *
 * `form-action` fica de fora de propósito: a página de contato usa
 * `<form action="mailto:...">`, que `'self'` bloquearia. Segue só em relatório.
 */
export function buildCspBloqueio() {
    return ["frame-ancestors 'none'", "base-uri 'self'", "object-src 'none'"].join('; ')
}

/** Destino da política de teste sem `'unsafe-eval'`; o `?politica=` separa os dois relatórios. */
const DESTINO_SEM_EVAL = '/api/csp-report?politica=sem-eval'

/**
 * Mesma política de `buildCsp()`, sem `'unsafe-eval'`, só em relatório e com
 * destino próprio. Serve para medir se o AdSense e o resto passam sem eval:
 * se vier violação `eval`, ele continua; se vier vazio por uma semana, sai.
 */
export function buildCspSemEval() {
    const partes = Object.entries(DIRETIVAS).map(([diretiva, valores]) => {
        const lista = diretiva === 'script-src' ? valores.filter(v => v !== "'unsafe-eval'") : valores
        return `${diretiva} ${lista.join(' ')}`
    })
    partes.push(`report-uri ${DESTINO_SEM_EVAL}`)
    partes.push('report-to csp-sem-eval')
    return partes.join('; ')
}

/** Cabeçalho `Reporting-Endpoints`, exigido pelo `report-to`. */
export function buildReportingEndpoints() {
    return `csp="${DESTINO_RELATORIO}", csp-sem-eval="${DESTINO_SEM_EVAL}"`
}
