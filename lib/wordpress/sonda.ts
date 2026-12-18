import { WP_SONDA_URL } from './config'

/**
 * Sonda do WordPress compartilhada pela verificação de saúde e pelo coletor de métricas.
 *
 * Medido em 18/12/2026: eram ~2,5 mil sondas em 2 h (~21 por minuto), cada uma montando o índice
 * da API no PHP (1,3 s sem filtro, 3,2 s com `_fields=namespaces`). Duas coisas aqui:
 *  - a sonda pede um recurso pequeno (`/wp/v2/types/post`), que prova a REST API de pé sem montar o índice;
 *  - o resultado bom vale 30 s, e chamadas simultâneas dividem o mesmo pedido. Falha não fica guardada
 *    (só divide o pedido em voo), para a recuperação aparecer na hora.
 */
export type ResultadoSonda = {
    ok: boolean
    latencyMs: number
    reason?: 'http-error' | 'invalid-response' | 'unreachable'
}

export const VALIDADE_SONDA_MS = 30_000

type Guardado = { em: number; resultado: ResultadoSonda }
let guardado: Guardado | null = null
let emVoo: Promise<ResultadoSonda> | null = null

/** Só para testes. */
export function limparSonda(): void {
    guardado = null
    emVoo = null
}

async function sondar(timeoutMs: number): Promise<ResultadoSonda> {
    const inicio = Date.now()
    try {
        const res = await fetch(WP_SONDA_URL, {
            cache: 'no-store',
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(timeoutMs),
        })
        const latencyMs = Date.now() - inicio
        if (!res.ok) return { ok: false, latencyMs, reason: 'http-error' }
        let corpo: { slug?: unknown }
        try {
            corpo = await res.json() as { slug?: unknown }
        } catch {
            return { ok: false, latencyMs, reason: 'invalid-response' }
        }
        if (corpo?.slug !== 'post') return { ok: false, latencyMs, reason: 'invalid-response' }
        return { ok: true, latencyMs }
    } catch {
        return { ok: false, latencyMs: Date.now() - inicio, reason: 'unreachable' }
    }
}

export async function sondarWordPress(timeoutMs: number, agora: () => number = Date.now): Promise<ResultadoSonda> {
    if (guardado && agora() - guardado.em < VALIDADE_SONDA_MS) return guardado.resultado
    if (emVoo) return emVoo
    emVoo = sondar(timeoutMs)
        .then(resultado => {
            if (resultado.ok) guardado = { em: agora(), resultado }
            return resultado
        })
        .finally(() => { emVoo = null })
    return emVoo
}
