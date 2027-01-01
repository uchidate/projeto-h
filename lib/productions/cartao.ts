import type { WPProduction } from '@/lib/wordpress/types'

/** Regra do cartão de produção (gancho de elenco e rede). Um endereço só: o desenho mora em components/productions/ProductionCard. */
/** Valores que o WordPress grava no lugar de "sem rede". */
const SEM_VALOR = /^(none|null|n\/?a|-|—)?$/i

/**
 * Gancho do cartão de catálogo: os dois primeiros nomes do elenco principal e a rede/plataforma.
 * Só dados já presentes na listagem; sem elenco não há gancho.
 */
export function ganchoProducao(acf: WPProduction['acf'] | undefined): { elenco: string; rede?: string; noAr: boolean } | null {
    const elenco = String(acf?.main_cast ?? '').split(',').map(n => n.replace(/\s*\([^)]*\)/g, '').trim()).filter(Boolean).slice(0, 2).join(', ')
    if (!elenco) return null
    const rede = String(acf?.network ?? '').trim()
    return { elenco, rede: SEM_VALOR.test(rede) ? undefined : rede, noAr: ['airing', 'ongoing'].includes(String(acf?.status_production)) }
}
