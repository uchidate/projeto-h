/**
 * Região da Amazon para quem visita de fora do Brasil.
 *
 * A região sai do FUSO HORÁRIO do navegador, decidida no cliente depois que a página carrega. Não vem do
 * servidor de propósito: decidir por país no servidor tira a ficha do cache da Cloudflare (TTFB pior numa
 * origem com CPU limitada). O fuso é uma aproximação — quem usa VPN ou viaja pode cair na região errada —,
 * e o custo do erro é só um link para outra loja da Amazon, que continua válido.
 */
export type RegiaoAmazon = 'us' | 'uk'

/** Fusos do Brasil: nesses casos o bloco não aparece (o site já mostra a loja brasileira). */
const FUSOS_DO_BRASIL = new Set([
    'America/Sao_Paulo', 'America/Bahia', 'America/Fortaleza', 'America/Recife', 'America/Belem', 'America/Maceio',
    'America/Araguaina', 'America/Santarem', 'America/Manaus', 'America/Porto_Velho', 'America/Boa_Vista',
    'America/Campo_Grande', 'America/Cuiaba', 'America/Rio_Branco', 'America/Eirunepe', 'America/Noronha',
])
const FUSOS_DO_REINO_UNIDO = new Set(['Europe/London', 'Europe/Belfast', 'Europe/Dublin', 'Europe/Jersey', 'Europe/Guernsey', 'Europe/Isle_of_Man'])

export function regiaoPeloFuso(fuso: string | undefined | null): RegiaoAmazon | null {
    if (!fuso || FUSOS_DO_BRASIL.has(fuso)) return null
    return FUSOS_DO_REINO_UNIDO.has(fuso) ? 'uk' : 'us'
}

/** ID de rastreamento de cada conta do Associates (não é segredo: aparece em todo link). */
const LOJAS: Record<RegiaoAmazon, { dominio: string; tag: string }> = {
    us: { dominio: 'www.amazon.com', tag: 'hallyuhub-20' },
    uk: { dominio: 'www.amazon.co.uk', tag: 'hallyuhub-21' },
}

/**
 * Link do item: direto no produto (`/dp/ASIN`) quando há código confirmado para a região; senão, a busca.
 * Cada região tem o seu código: o mesmo produto costuma ter outro ASIN no Reino Unido, e um código errado
 * levaria a uma página inexistente.
 */
export function linkDoItem(regiao: RegiaoAmazon, busca: string, asin?: string): string {
    if (asin) return `https://${LOJAS[regiao].dominio}/dp/${asin}?tag=${LOJAS[regiao].tag}`
    return linkDaAmazon(regiao, busca)
}

/** Link de busca com o ID de rastreamento. Vale para qualquer produto comprado na sessão. */
export function linkDaAmazon(regiao: RegiaoAmazon, busca: string): string {
    const { dominio, tag } = LOJAS[regiao]
    return `https://${dominio}/s?k=${encodeURIComponent(busca).replace(/%20/g, '+')}&tag=${tag}`
}
