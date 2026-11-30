import * as Sentry from '@sentry/nextjs'

export async function register() {
    if (process.env.NEXT_RUNTIME === 'nodejs') {
        await import('./sentry.server.config')
        // Aquece o indice da busca sem segurar a subida do servidor: a primeira
        // busca depois de cada deploy nao precisa cair no caminho REST lento.
        void import('./lib/search/index').then(m => m.aguardarIndice()).catch(() => {})
    }
    if (process.env.NEXT_RUNTIME === 'edge') {
        await import('./sentry.edge.config')
    }
}

// Sentry guarda o detalhe; o contador (so no runtime Node, onde vive o registro
// do /api/metrics) da a taxa para o alerta do Prometheus.
export const onRequestError: typeof Sentry.captureRequestError = async (err, request, context) => {
    if (process.env.NEXT_RUNTIME === 'nodejs') {
        const { registrarErroDeRequisicao } = await import('./lib/metrics/erros')
        registrarErroDeRequisicao(context?.routeType)
    }
    return Sentry.captureRequestError(err, request, context)
}
