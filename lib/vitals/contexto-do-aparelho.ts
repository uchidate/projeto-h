/**
 * Rede e porte do aparelho, em faixas largas, para ler junto das métricas de experiência.
 *
 * Sem isso, "LCP ruim" não diz se o problema é o site ou o celular e a rede de quem visitou.
 * Só faixas (nunca o valor exato) e nada que identifique a pessoa: `effectiveType`, `saveData`,
 * memória e núcleos aproximados que o próprio navegador expõe. Navegador sem a API devolve 'desconhecido'.
 */
export type ContextoDoAparelho = { rede: string; aparelho: string }

type Navegador = {
    connection?: { effectiveType?: string; saveData?: boolean }
    deviceMemory?: number
    hardwareConcurrency?: number
}

export function contextoDoAparelho(nav: Navegador | null = typeof navigator === 'undefined' ? null : (navigator as unknown as Navegador)): ContextoDoAparelho {
    if (!nav) return { rede: 'desconhecido', aparelho: 'desconhecido' }
    const tipo = nav.connection?.effectiveType
    const rede = nav.connection?.saveData ? 'economia' : tipo && ['slow-2g', '2g', '3g', '4g'].includes(tipo) ? tipo : 'desconhecido'

    const memoria = nav.deviceMemory
    const nucleos = nav.hardwareConcurrency
    let aparelho = 'desconhecido'
    if (typeof memoria === 'number') aparelho = memoria <= 2 ? 'basico' : memoria <= 4 ? 'medio' : 'alto'
    else if (typeof nucleos === 'number') aparelho = nucleos <= 4 ? 'basico' : nucleos <= 6 ? 'medio' : 'alto'
    return { rede, aparelho }
}
