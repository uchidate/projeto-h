/**
 * Texto dos botões de compra: diz para qual loja o clique leva. Fica fora dos componentes `'use client'`
 * porque componentes de servidor também chamam.
 */
const LOJAS: Record<string, { nome: string; artigo: 'na' | 'no' }> = {
    shopee: { nome: 'Shopee', artigo: 'na' },
    amazon: { nome: 'Amazon', artigo: 'na' },
    mercadolivre: { nome: 'Mercado Livre', artigo: 'no' },
    magalu: { nome: 'Magalu', artigo: 'no' },
    shein: { nome: 'Shein', artigo: 'na' },
}

export const nomeDaLoja = (store: string | null | undefined): string | null => LOJAS[store ?? '']?.nome ?? null

export function chamadaDaLoja(store: string | null | undefined): string {
    const loja = LOJAS[store ?? '']
    return loja ? `Ver ${loja.artigo} ${loja.nome}` : 'Ver produto'
}
