'use client'

import { LinkExterno } from '@/components/ui/LinkExterno'
import Image from 'next/image'
import { ExternalLink, Star } from 'lucide-react'
import { zoomDaFoto } from '@/lib/wordpress/fotoDeRevendedora'
import { Preco } from '@/components/ui/Preco'
import { chamadaDaLoja } from '@/lib/wordpress/chamada-da-loja'
import type { StoreProduct } from '@/lib/wordpress/store'
import type { DadosDoCartao } from './comum'
import { SeloDesconto } from './SeloDesconto'

interface Props {
    product: StoreProduct
    dados: DadosDoCartao
    url: string
    registrarClique: () => void
}

/** Cartão em linha: foto à esquerda, texto e botão "Ver oferta" à direita. */
export function CartaoEmLinha({ product, dados, url, registrarClique }: Props) {
    const { acf, name, cfg, desconto, vendidos } = dados
        return (
            <LinkExterno tipo="patrocinado" href={url}
                title={`Ver no ${cfg.label} (link externo)`}
                onClick={registrarClique}
                className="group relative flex gap-3 rounded-xl border border-border bg-background p-2.5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.18)] transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.45)] sm:gap-4 sm:p-3">
                <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg bg-white sm:h-36 sm:w-36">
                    {acf.image_url ? (
                        <Image src={acf.image_url} alt={name} fill sizes="(max-width: 640px) 112px, 144px" className={zoomDaFoto(product.id) ? `object-cover ${zoomDaFoto(product.id)}` : 'object-contain p-1'} />
                    ) : (
                        <div className="flex h-full w-full items-end bg-linear-to-br from-foreground/90 to-foreground/70 p-2">
                            <span className="line-clamp-4 text-xs font-black uppercase leading-tight text-background/60">{name}</span>
                        </div>
                    )}
                    {desconto !== null && (
                        <SeloDesconto percentual={desconto} tom="contraste" className="absolute left-1 top-1" />
                    )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-center gap-1.5">
                        <span className={`font-mono text-[10px] font-bold uppercase tracking-wide ${cfg.color}`}>{cfg.label}</span>
                        {acf.rating && acf.rating > 0 && (
                            <span className="ml-auto flex items-center gap-1 text-[11px] font-bold text-muted">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                {acf.rating.toFixed(1)}
                            </span>
                        )}
                    </div>
                    <span className="mt-1 line-clamp-3 text-[14px] font-bold leading-tight text-foreground group-hover:text-accent sm:text-[15px]">{name}</span>
                    {(acf.price || acf.original_price) && (
                        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
                            {acf.price && <span className="whitespace-nowrap text-[18px] font-black tracking-tight text-foreground"><Preco valor={acf.price} /></span>}
                            {acf.original_price && <span className="whitespace-nowrap text-[11px] text-muted line-through">{acf.original_price}</span>}
                            {product.precoVistoEm && <span className="whitespace-nowrap text-[11px] text-muted">visto em {product.precoVistoEm}</span>}
                        </div>
                    )}
                    {vendidos ? <span className="mt-0.5 truncate text-[11px] font-medium text-muted">{vendidos} vendidos</span> : null}
                    <span className="mt-auto inline-flex w-fit items-center gap-1 rounded-lg bg-accent-a11y px-3.5 py-2 text-[12px] font-bold text-white shadow-sm group-hover:brightness-110">
                        {chamadaDaLoja(acf.store)} <ExternalLink className="h-3 w-3" />
                    </span>
                </div>
            </LinkExterno>
        )
}
