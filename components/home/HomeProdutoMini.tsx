'use client'

import { LinkExterno } from '@/components/ui/LinkExterno'
import Image from 'next/image'
import { trackProductClick } from '@/lib/analytics'
import { stripHtml } from '@/lib/utils'
import type { StoreProduct } from '@/lib/wordpress/store'
import { chamadaDaLoja } from '@/lib/wordpress/chamada-da-loja'

/**
 * Produto pequeno da prateleira de uma editoria: foto, nome, preço e botão com o nome da loja; o clique vai ao
 * marketplace e é medido. Cada informação tem altura fixa: os cartões das três colunas saem iguais e alinhados,
 * tenha o nome uma ou duas linhas, tenha o preço "a partir de" ou não (2026-12-05).
 */
export function HomeProdutoMini({ product, contexto, posicao }: { product: StoreProduct; contexto: string; posicao?: number }) {
    const { acf, title } = product
    const nome = stripHtml(title.rendered)
    if (!acf.affiliate_url || !acf.image_url) return null
    const faixa = /^a partir de (.+)$/i.exec(acf.price ?? '')
    return (
        <LinkExterno tipo="patrocinado" href={acf.affiliate_url}
            onClick={() => trackProductClick({ productId: product.id, store: acf.store ?? 'outro', contexto, posicao })}
            className="group flex h-full min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-background shadow-[0_2px_10px_-4px_rgba(0,0,0,0.18)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.45)]">
            <span className="relative block aspect-square bg-white">
                <Image src={acf.image_url} alt={nome} fill sizes="(max-width: 1024px) 45vw, 12vw" className="object-contain p-1.5" />
            </span>
            <span className="flex flex-1 flex-col border-t border-border/60 p-2">
                <span className="line-clamp-2 block h-[2.75em] text-[12px] font-semibold leading-snug text-foreground group-hover:text-accent">{nome}</span>
                <span className="mt-1.5 block h-4 text-[11px] font-medium leading-4 text-muted">{faixa ? 'a partir de' : ''}</span>
                <span className="block h-5 truncate text-[16px] font-black leading-5 tabular-nums text-accent-a11y">{faixa ? faixa[1] : acf.price}</span>
                <span className="mt-2 flex h-8 items-center justify-center whitespace-nowrap rounded-md border border-accent-a11y bg-accent-a11y px-1 text-[11px] font-bold text-white shadow-sm transition group-hover:brightness-110">
                    {chamadaDaLoja(acf.store)}
                </span>
            </span>
        </LinkExterno>
    )
}
