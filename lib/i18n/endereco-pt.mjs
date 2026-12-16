/**
 * O português saiu da raiz para `/pt/...` (2026-12-16). Aqui fica o que decide quais endereços antigos
 * redirecionam: só o primeiro segmento que é página em português. Arquivos (robots, sitemaps, feed,
 * imagens), `/api` e os links curtos não entram. `.mjs` porque o next.config.mjs também lê.
 */
import { ROTAS_MIGRADAS } from './rotas-migradas.mjs'

const SEGMENTOS_PT = new Set(ROTAS_MIGRADAS.map(({ pt }) => pt.split('/')[1]).filter(Boolean))

/**
 * Destino em `/pt` de um caminho antigo em português, ou `null` quando o caminho não muda.
 * @param {string} caminho
 * @returns {string | null}
 */
export function destinoEmPt(caminho) {
    const [, primeiro] = caminho.split(/[?#]/)[0].split('/')
    return SEGMENTOS_PT.has(primeiro) ? `/pt${caminho}` : null
}

/**
 * Caminho sem o `/pt`, para quem compara o endereço atual com um link escrito em português.
 * @param {string} caminho
 * @returns {string}
 */
export function semPrefixoPt(caminho) {
    return caminho.replace(/^\/pt(?=\/|$|\?|#)/, '') || '/'
}
