/**
 * Altura que o anúncio de âncora do Google ocupa no rodapé agora. O banner de consentimento sobe
 * esse tanto para ficar acima dele: no mesmo z-index máximo, quem entra depois no DOM (o anúncio)
 * cobria o banner.
 */
const SELETOR = 'ins.adsbygoogle[data-anchor-status], body > ins.adsbygoogle, .google-anchor, iframe[id^="aswift"][style*="fixed"]'

export function alturaDaAncora(doc: Document, alturaDaTela: number): number {
    let altura = 0
    for (const el of doc.querySelectorAll<HTMLElement>(SELETOR)) {
        if (el.hasAttribute('data-vignette-loaded') || el.getAttribute('data-anchor-status') === 'dismissed') continue
        const caixa = el.getBoundingClientRect()
        // Só a âncora de baixo: encostada no rodapé e sem cobrir a tela (vinheta e âncora no topo ficam de fora).
        if (caixa.height <= 0 || caixa.height > alturaDaTela / 2 || caixa.top >= alturaDaTela) continue
        if (caixa.bottom < alturaDaTela - 8) continue
        altura = Math.max(altura, Math.round(alturaDaTela - caixa.top))
    }
    return altura
}
