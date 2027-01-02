import { calcularDesconto, ehMenorPrecoEmDias, ehNovo, leituraDePreco, quedaDePreco, type StoreProduct } from '@/lib/wordpress/store'
import { stripHtml } from '@/lib/utils'
import { chamadaDaLoja } from '@/lib/wordpress/chamada-da-loja'

export const STORE_CONFIG: Record<string, { label: string; color: string; bg: string; textColor: string; stripe: string }> = {
    shopee:       { label: 'Shopee',        color: 'text-orange-500', bg: 'bg-orange-700',  textColor: 'text-white', stripe: 'bg-orange-600' },
    amazon:       { label: 'Amazon',        color: 'text-[#FF9900]',  bg: 'bg-[#232F3E]',  textColor: 'text-white', stripe: 'bg-[#FF9900]' },
    mercadolivre: { label: 'Mercado Livre', color: 'text-yellow-500', bg: 'bg-[#FFF159]',   textColor: 'text-[#333]', stripe: 'bg-[#FFE600]' },
    magalu:       { label: 'Magalu',        color: 'text-blue-600',   bg: 'bg-[#0072d9]',  textColor: 'text-white', stripe: 'bg-[#0072d9]' },
    shein:        { label: 'Shein',         color: 'text-foreground', bg: 'bg-foreground',  textColor: 'text-background', stripe: 'bg-foreground' },
    outro:        { label: 'Ver produto',   color: 'text-muted',      bg: 'bg-muted',       textColor: 'text-white', stripe: 'bg-muted' },
}

/** Tudo o que os formatos do cartão calculam do produto, num lugar só. */
export function dadosDoCartao(product: StoreProduct) {
    const { acf, title } = product
    const name = stripHtml(title.rendered)
    const store = acf.store ?? 'outro'
    const cfg = STORE_CONFIG[store] ?? STORE_CONFIG.outro
    const desconto = calcularDesconto(acf.price, acf.original_price)
    const menorPreco = ehMenorPrecoEmDias(acf.price, acf.price_history, 30)
    const queda = quedaDePreco(acf.price, acf.price_history, 30)
    const novo = ehNovo(product.date_gmt, 14)
    const leitura = leituraDePreco(acf.price, acf.price_history)
    // `sold_count` chega como texto: "0" é verdadeiro e virava "0 vendidos".
    const vendidos = Number(acf.sold_count) > 0 ? acf.sold_count : null
    // Alguns produtos antigos têm `badge` preenchido à mão com o próprio
    // percentual (ex.: "-37") — dado legado que agora duplica o desconto
    // calculado ao lado. Um badge de verdade não é só um número.
    const badgeTexto = acf.badge && !/^-?\d+%?$/.test(acf.badge.trim()) ? acf.badge : null
    const chamada = chamadaDaLoja(acf.store)
    return { acf, name, store, cfg, desconto, menorPreco, queda, novo, leitura, vendidos, badgeTexto, chamada }
}

export type DadosDoCartao = ReturnType<typeof dadosDoCartao>
