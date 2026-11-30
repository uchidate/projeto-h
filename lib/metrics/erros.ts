import { metricas, TIPOS_DE_ERRO } from './registry'

type Tipo = (typeof TIPOS_DE_ERRO)[number]

/**
 * Conta um erro de servidor capturado pelo Next (`onRequestError`). Nunca lança:
 * medir não pode derrubar o tratamento do erro que está sendo medido.
 */
export function registrarErroDeRequisicao(routeType: unknown): void {
    try {
        const tipo: Tipo = (TIPOS_DE_ERRO as readonly unknown[]).includes(routeType)
            ? (routeType as Tipo)
            : 'render'
        metricas().errosDeRequisicao.inc({ tipo })
    } catch {
        // métrica é auxiliar
    }
}
