'use client'

import { LinkExterno } from '@/components/ui/LinkExterno'
import Image from 'next/image'
import { ExternalLink } from 'lucide-react'
import { zoomDaFoto } from '@/lib/wordpress/fotoDeRevendedora'
import { Preco } from '@/components/ui/Preco'
import type { StoreProduct } from '@/lib/wordpress/store'
import type { DadosDoCartao } from './comum'

interface Props {
    product: StoreProduct
    dados: DadosDoCartao
    url: string
    registrarClique: () => void
}

/** Cartão compacto: miniatura, nome, preço e loja. */
export function CartaoCompacto({ product, dados, url, registrarClique }: Props) {
    const { acf, name, cfg } = dados
        return (
            <LinkExterno tipo="patrocinado" href={url}
                onClick={registrarClique}
                className="flex gap-3 border border-border bg-background p-3 transition-colors hover:border-accent/40 group">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-surface">
                    {acf.image_url ? (
                        <Image src={acf.image_url} alt={name} fill sizes="64px" className={`object-cover ${zoomDaFoto(product.id)}`} />
                    ) : (
                        <div className="flex h-full w-full items-end bg-linear-to-br from-foreground/90 to-foreground/70 p-1">
                            <span className="line-clamp-3 text-[10px] font-black uppercase leading-tight text-background/60">{name}</span>
                        </div>
                    )}
                </div>
                <div className="min-w-0 flex-1">
                    <p className="line-clamp-3 text-[13px] font-semibold leading-snug text-foreground">{name}</p>
                    {acf.price && <p className="mt-1 text-sm font-black text-foreground"><Preco valor={acf.price} /></p>}
                    {product.precoVistoEm && <p className="text-[11px] text-muted">visto em {product.precoVistoEm}</p>}
                    <span className={`mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide ${cfg.bg} ${cfg.textColor}`}>
                        {cfg.label}
                    </span>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 self-center text-muted" />
            </LinkExterno>
        )
}
