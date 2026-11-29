import { createHmac } from 'node:crypto'

/**
 * IP do visitante assinado, para o WordPress confiar nele.
 *
 * Por que existe: o Next chama o WP de dentro do servidor, então o WP só enxerga
 * o IP do próprio servidor e o limite de tentativas por IP vira um contador único
 * do site inteiro (20 erros de qualquer lugar travam o login de todos). O WP
 * ignora X-Forwarded-For de propósito, porque o cliente pode forjá-lo. A saída
 * é assinar o IP com um segredo que só Next e WP conhecem: o REVALIDATE_SECRET,
 * que o WP já guarda (`oc_revalidate_secret`). Sem segredo novo para distribuir.
 *
 * O formato tem de bater com `oc_client_ip_assinado()` em wordpress/hallyuhub-cpts.php:
 * HMAC-SHA256 hex de `client-ip-v1|<ip>|<timestamp>`.
 */
export const CLIENT_IP_HEADERS = {
    ip: 'X-OC-Client-IP',
    ts: 'X-OC-Client-IP-Ts',
    sig: 'X-OC-Client-IP-Sig',
} as const

export function assinaturaDoIp(ip: string, ts: string, segredo: string): string {
    return createHmac('sha256', segredo).update(`client-ip-v1|${ip}|${ts}`).digest('hex')
}

/** Cabeçalhos assinados, ou `{}` quando falta IP ou segredo (o WP cai no comportamento antigo). */
export function signedClientIpHeaders(
    ip: string | null,
    segredo: string | undefined = process.env.REVALIDATE_SECRET,
    agora: number = Date.now(),
): Record<string, string> {
    if (!ip || !segredo) return {}
    const ts = String(Math.floor(agora / 1000))
    return {
        [CLIENT_IP_HEADERS.ip]: ip,
        [CLIENT_IP_HEADERS.ts]: ts,
        [CLIENT_IP_HEADERS.sig]: assinaturaDoIp(ip, ts, segredo),
    }
}
