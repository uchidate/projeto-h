import { SITE_URL } from '@/lib/constants/site'

// Era public/robots.txt; virou rota para o dominio dos sitemaps vir da
// configuracao (identidade.mjs). Conteudo estatico: gerado no build.
export const dynamic = 'force-static'
// 1 h. Estático sem `revalidate` sai com s-maxage de 1 ano: a Cloudflare guardou o robots.txt antigo por 2 h depois
// do deploy de 19/12/2026 (filtros de guia) e só um expurgo manual tirou. Com 1 h, uma mudança chega sozinha.
export const revalidate = 3600

// Filtros de guia (plataforma, ano, gênero): cada combinação é uma URL nova e custa ~6 consultas ao WordPress na origem,
// e robôs enumeram as combinações (≈25 mil pedidos/dia a /pt/guias, 85% indo à origem, contra ~200 vistas humanas).
// Em 90 dias de Search Console esses filtros somaram ~1 impressão por URL; `page` e `type` (paginação e tipo) dão
// cliques e continuam livres. O usuário não é afetado: só o rastreamento. O canonical da página já aponta para a base.
// `guias` é o caminho em português; `guides`, o do inglês.
const FILTROS_DE_GUIA = ['guias', 'guides'].flatMap(caminho =>
    ['platform', 'year', 'genre'].map(param => `Disallow: /*/${caminho}/*${param}=`),
).join('\n')

const ROBOTS = `User-agent: *
Allow: /

# API não é conteúdo indexável
Disallow: /api/

# Filtros de guia: combinações sem fim e sem procura (ver o comentário no código).
${FILTROS_DE_GUIA}

# Páginas privadas e busca permanecem rastreáveis para o Google ler noindex.
# Autenticação protege os dados; robots.txt não é controle de acesso.

# ── Robôs de IA ────────────────────────────────────────────────────────────
# Busca e resposta com citação (trazem visitas): liberados.
# Treino de modelo (não trazem visitas): negados.
# Decisão de 2026-09-15; o bloqueio geral na borda do Cloudflare foi desligado
# para este arquivo passar a valer.

User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: PetalBot
Allow: /
Disallow: /api/
${FILTROS_DE_GUIA}

User-agent: GPTBot
User-agent: ClaudeBot
User-agent: CCBot
User-agent: Bytespider
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: Meta-ExternalAgent
User-agent: Amazonbot
User-agent: cohere-ai
User-agent: Diffbot
Disallow: /

# Sitemap
Sitemap: ${SITE_URL}/sitemap-static.xml
Sitemap: ${SITE_URL}/sitemap-news.xml
`

export function GET() {
    return new Response(ROBOTS, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
