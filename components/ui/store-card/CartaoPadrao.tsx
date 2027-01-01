'use client'

import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { Building2, ExternalLink, Star, Utensils } from 'lucide-react'
import { zoomDaFoto } from '@/lib/wordpress/fotoDeRevendedora'
import { Preco } from '@/components/ui/Preco'
import type { ProductLink } from '@/lib/wordpress/productLinks'
import type { StoreProduct } from '@/lib/wordpress/store'
import type { DadosDoCartao } from './comum'

interface Props {
    product: StoreProduct
    dados: DadosDoCartao
    url: string
    registrarClique: () => void
    link?: ProductLink
}

/** Cartão padrão: faixa da loja na lateral, oferta ao passar o mouse e ficha ligada. */
export function CartaoPadrao({ product, dados, url, registrarClique, link }: Props) {
    const { acf, name, cfg, desconto, menorPreco, queda, novo, vendidos, badgeTexto } = dados
    return (
        <div className={`relative flex h-full flex-col p-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.35)] ${
                acf.featured
                    ? 'border-2 border-accent/70 bg-accent-a11y/4 hover:border-accent'
                    : 'border border-border/60 bg-background hover:border-accent/50'
            }`}>
        <span className={`absolute inset-y-0 left-0 w-1 ${cfg.stripe}`} aria-hidden="true" />
        <a href={url} target="_blank" rel="noopener noreferrer sponsored"
            title={`Ver no ${cfg.label} (link externo)`}
            onClick={registrarClique}
            className="group relative flex flex-1 flex-col">
            <div className="relative aspect-square overflow-hidden bg-surface">
                {acf.image_url ? (
                    <Image src={acf.image_url} alt={name} fill
                        sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 220px"
                        className={`object-cover transition-transform duration-500 ${zoomDaFoto(product.id) || 'group-hover:scale-[1.06]'}`} />
                ) : (
                    <div className="flex h-full w-full items-end bg-linear-to-br from-foreground/90 to-foreground/70 p-3">
                        <span className="line-clamp-4 text-sm font-black uppercase leading-tight text-background/60">{name}</span>
                    </div>
                )}
                <div className="absolute left-1.5 top-1.5 flex flex-col items-start gap-1">
                    {desconto !== null && (
                        <span className="bg-foreground px-1.5 py-0.5 font-mono text-[10px] font-black tabular-nums text-background">
                            -{desconto}%
                        </span>
                    )}
                    {badgeTexto && (
                        <span className="bg-accent-a11y px-1.5 py-0.5 font-mono text-[10px] font-black uppercase tracking-wide text-white">
                            {badgeTexto}
                        </span>
                    )}
                </div>
                <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center gap-1 bg-accent py-1.5 text-[11px] font-black uppercase tracking-wide text-white transition-transform duration-200 group-hover:translate-y-0">
                    Ver oferta <ExternalLink className="h-3 w-3" />
                </span>
            </div>
            <div className="mt-2 flex h-5 items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                    <span className={`px-1 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide ${cfg.color}`}>{cfg.label}</span>
                    {novo && (
                        <span className="bg-accent px-1 py-0.5 font-mono text-[10px] font-black uppercase tracking-wide text-white">
                            Novo
                        </span>
                    )}
                </div>
                {acf.rating && acf.rating > 0 && (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-muted">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {acf.rating.toFixed(1)}
                    </span>
                )}
            </div>
            <span className="mt-1 line-clamp-2 min-h-[2.5em] text-[14px] font-bold leading-tight text-foreground transition-colors group-hover:text-accent sm:text-[15px]">
                {name}
            </span>
            {(acf.price || acf.original_price) && (
                <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
                    {acf.price && <span className="whitespace-nowrap text-[17px] font-black tracking-tight text-foreground sm:text-[18px]"><Preco valor={acf.price} /></span>}
                    {acf.original_price && <span className="whitespace-nowrap text-[11px] text-muted line-through">{acf.original_price}</span>}
                    {product.precoVistoEm && <span className="whitespace-nowrap text-[11px] text-muted">visto em {product.precoVistoEm}</span>}
                </div>
            )}
            {/* Altura reservada só a partir do sm, onde a grade alinha os cartões; no celular a faixa rola de lado e o espaço vazio só alongava o cartão. */}
            <div className="mt-auto flex flex-col justify-end pt-1 sm:min-h-[3.6rem]">
            {queda && (
                <span className="mt-0.5 text-[11px] font-bold text-accent">
                    Caiu {queda.percentual}% (era {queda.de.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })})
                </span>
            )}
            {menorPreco && (
                <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wide text-accent">
                    Menor preço em 30 dias
                </span>
            )}
            {/* "Curadoria HallyuHub" no lugar de vendas zeradas era só enchimento: ocupava uma linha em todo cartão. */}
            {vendidos ? <span className="mt-1 truncate text-[11px] font-medium text-muted">{vendidos} vendidos</span> : null}
            </div>
        </a>
        {link && (
            <Link href={link.type === 'company' ? `/empresas/${link.slug}` : `/comidas/${link.slug}`}
                className="mt-1 block truncate px-1 pt-1.5 text-[11px] font-semibold text-accent hover:underline">
                {link.type === 'company' ? <Building2 className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden /> : <Utensils className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden />}Sobre {link.title}
            </Link>
        )}
        </div>
    )
}
