/**
 * Atribuição do INP: qual elemento e qual fase da pior interação da visita.
 *
 * O INP real das fichas (p75 ~250 ms no laptop) não aparece no laboratório:
 * os botões respondem em ~80 ms. Sem saber se o tempo vai para o atraso de
 * entrada (página ocupada), o processamento (nosso código) ou o desenho,
 * qualquer correção é palpite. Só mede e não muda comportamento nenhum.
 */

export type InpDetalhe = {
    alvo: string
    tipoEvento: string
    atrasoEntrada: number
    processamento: number
    desenho: number
}

/** Só interações acima disso interessam; o resto é ruído e volume de Umami. */
export const LIMITE_INP_MS = 200

type EntradaDeEvento = {
    name: string
    startTime: number
    duration: number
    processingStart: number
    processingEnd: number
    target?: Node | null
}

/**
 * Nome curto e sem dado pessoal: tag mais rótulo de interface (aria-label ou
 * texto do botão), cortado. Nunca valor de campo digitado.
 */
export function descreverAlvo(no: Node | null | undefined): string {
    if (!no || no.nodeType !== 1) return 'desconhecido'
    const el = no as Element
    const tag = el.tagName.toLowerCase()
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return tag
    const rotulo = (el.getAttribute('aria-label') ?? el.textContent ?? '').replace(/\s+/g, ' ').trim()
    return rotulo ? `${tag}:${rotulo.slice(0, 40)}` : tag
}

/** A entrada mais lenta é a que define o INP da visita. */
export function detalharInp(valor: number, entradas: readonly unknown[] | undefined): InpDetalhe | null {
    if (valor <= LIMITE_INP_MS || !entradas?.length) return null
    const pior = (entradas as EntradaDeEvento[]).reduce((a, b) => (b.duration > a.duration ? b : a))
    if (typeof pior.processingStart !== 'number' || typeof pior.processingEnd !== 'number') return null
    const atraso = Math.max(0, pior.processingStart - pior.startTime)
    const processamento = Math.max(0, pior.processingEnd - pior.processingStart)
    const desenho = Math.max(0, pior.startTime + pior.duration - pior.processingEnd)
    return {
        alvo: descreverAlvo(pior.target),
        tipoEvento: pior.name,
        atrasoEntrada: Math.round(atraso),
        processamento: Math.round(processamento),
        desenho: Math.round(desenho),
    }
}
