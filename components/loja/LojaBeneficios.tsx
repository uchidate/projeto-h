import { CORES_DA_LOJA as COR } from '@/lib/loja/cores'
import { ShoppingCart, Truck, TrendingDown } from 'lucide-react'

interface Props {
    comFrete: number
    comHistorico: number
}

/** Faixa escura no topo da loja: só afirma o que a própria loja mede (contagens reais) ou o que é verdade do modelo (compra na Shopee e no Mercado Livre). */
export function LojaBeneficios({ comFrete, comHistorico }: Props) {
    const itens = [
        comFrete > 0 && { Icone: Truck, titulo: 'Frete grátis', texto: `em ${comFrete} produtos` },
        comHistorico > 0 && { Icone: TrendingDown, titulo: 'Preço acompanhado', texto: `histórico de ${comHistorico} produtos` },
        { Icone: ShoppingCart, titulo: 'Compra na loja', texto: 'Shopee e Mercado Livre' },
    ].filter(Boolean) as { Icone: typeof Truck; titulo: string; texto: string }[]
    return (
        <ul aria-label="Vantagens da loja" style={{ backgroundColor: COR.noite, color: '#fff' }} className="grid grid-cols-1 divide-y divide-white/15 rounded-md sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {itens.map(({ Icone, titulo, texto }) => (
                <li key={titulo} className="flex items-center gap-3 px-4 py-2.5">
                    <Icone className="h-5 w-5 shrink-0" style={{ color: COR.compra }} aria-hidden />
                    <p className="min-w-0 text-[13px] leading-tight"><strong className="font-bold">{titulo}</strong> <span style={{ opacity: 0.7 }}>· {texto}</span></p>
                </li>
            ))}
        </ul>
    )
}
