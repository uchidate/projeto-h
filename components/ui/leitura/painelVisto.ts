import { useSyncExternalStore } from 'react'

/**
 * O botão ⌄ do painel passa batido se for só uma setinha. Enquanto a pessoa nunca o abriu neste aparelho, ele
 * leva um ponto pulsando; depois da primeira abertura fica só o rosto das sugestões, sem chamar atenção.
 */
const CHAVE_PAINEL_VISTO = 'hh-painel-visto'
const ouvintesPainel = new Set<() => void>()
const assinarPainel = (f: () => void) => { ouvintesPainel.add(f); return () => { ouvintesPainel.delete(f) } }
const painelJaVisto = () => { try { return window.localStorage.getItem(CHAVE_PAINEL_VISTO) === '1' } catch { return true } }
export const marcarPainelVisto = () => {
    try { window.localStorage.setItem(CHAVE_PAINEL_VISTO, '1') } catch { /* sem armazenamento: o ponto some só nesta página */ }
    ouvintesPainel.forEach(f => f())
}

/** Já abriu o painel alguma vez neste aparelho? (No servidor vale "sim", para não pintar o ponto.) */
export function usePainelVisto() {
    return useSyncExternalStore(assinarPainel, painelJaVisto, () => true)
}
