'use client'

import { LinkExterno } from '@/components/ui/LinkExterno'
import Image from 'next/image'
import { ExternalLink } from 'lucide-react'
import type { StoreProduct } from '@/lib/wordpress/store'
import { calcularDesconto, quedaDePreco } from '@/lib/wordpress/store'
import { chamadaDaLoja } from '@/lib/wordpress/chamada-da-loja'
import { trackProductClick } from '@/lib/analytics'
import { CORES_DA_LOJA as COR } from '@/lib/loja/cores'
import { intlLocale } from '@/lib/i18n/format'
import { registrarInteresse } from '@/lib/loja/interesses'

const brl = (n: number) => n.toLocaleString(intlLocale(), { style: 'currency', currency: 'BRL' })

/** Cartão largo com o produto de maior queda de preço nos últimos 30 dias (dado do histórico, não "oferta do dia"). */
export function LojaOfertaDestaque({ product }: { product: StoreProduct }) {
    const { acf } = product
    if (!acf.affiliate_url) return null
    const queda = quedaDePreco(acf.price, acf.price_history)
    const desconto = queda?.percentual ?? calcularDesconto(acf.price, acf.original_price)
    const name = product.title.rendered.replace(/<[^>]+>/g, '')
    const de = queda ? brl(queda.de) : desconto !== null ? acf.original_price : null
    return (
        <LinkExterno tipo="patrocinado" href={acf.affiliate_url} data-bloco="loja:oferta-destaque"
            onClick={() => { trackProductClick({ productId: product.id, store: acf.store ?? 'outro', contexto: 'loja:oferta-destaque', descoberta: product.descoberta }); registrarInteresse({ id: product.id, categoria: acf.category }) }}
            className="group grid overflow-hidden rounded-md border-2 border-foreground bg-background sm:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
            <span className="relative block aspect-[4/3] bg-white sm:aspect-auto sm:min-h-[220px]">
                {acf.image_url && <Image src={acf.image_url} alt={name} fill sizes="(max-width: 640px) 100vw, 260px" className="object-contain p-4" priority />}
                {desconto !== null && <span style={{ backgroundColor: COR.desconto, color: '#fff' }} className="absolute left-3 top-3 rounded-sm px-2.5 py-1.5 text-[15px] font-black tabular-nums leading-none">-{desconto}%</span>}
            </span>
            <span className="flex flex-col justify-center gap-2 border-t-2 border-foreground p-4 sm:border-l-2 sm:border-t-0 sm:p-6">
                <span style={{ backgroundColor: COR.desconto, color: '#fff' }} className="w-fit rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em]">Maior queda de preço</span>
                <span className="line-clamp-2 font-[family-name:var(--font-playfair)] text-[22px] font-semibold leading-tight group-hover:text-accent-a11y sm:text-[26px]">{name}</span>
                <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span style={{ color: COR.preco }} className="text-[30px] font-black leading-none tracking-tight tabular-nums sm:text-[36px]">{acf.price}</span>
                    {de && <span className="text-[14px] text-muted line-through">{de}</span>}
                </span>
                {queda && <span style={{ color: COR.preco }} className="text-[13px] font-semibold">Caiu {queda.percentual}% nos últimos 30 dias</span>}
                <span style={{ backgroundColor: COR.compra, color: COR.texto }} className="mt-1 inline-flex h-11 w-fit items-center gap-2 rounded-full px-7 text-[14px] font-bold transition group-hover:brightness-95">
                    {chamadaDaLoja(acf.store)} <ExternalLink className="h-4 w-4" aria-hidden />
                </span>
            </span>
        </LinkExterno>
    )
}
