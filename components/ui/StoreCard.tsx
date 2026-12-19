'use client'

import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { Building2, ExternalLink, Star, Utensils } from 'lucide-react'
import { calcularDesconto, ehMenorPrecoEmDias, ehNovo, leituraDePreco, quedaDePreco, type StoreProduct } from '@/lib/wordpress/store'
import { stripHtml } from '@/lib/utils'
import { trackProductClick } from '@/lib/analytics'
import type { ProductLink } from '@/lib/wordpress/productLinks'
import { zoomDaFoto } from '@/lib/wordpress/fotoDeRevendedora'
import { Preco } from '@/components/ui/Preco'
import { chamadaDaLoja } from '@/lib/wordpress/chamada-da-loja'
import { CORES_DA_LOJA as COR } from '@/lib/loja/cores'
import { registrarInteresse } from '@/lib/loja/interesses'

export const STORE_CONFIG: Record<string, { label: string; color: string; bg: string; textColor: string; stripe: string }> = {
    shopee:       { label: 'Shopee',        color: 'text-orange-500', bg: 'bg-orange-700',  textColor: 'text-white', stripe: 'bg-orange-600' },
    amazon:       { label: 'Amazon',        color: 'text-[#FF9900]',  bg: 'bg-[#232F3E]',  textColor: 'text-white', stripe: 'bg-[#FF9900]' },
    mercadolivre: { label: 'Mercado Livre', color: 'text-yellow-500', bg: 'bg-[#FFF159]',   textColor: 'text-[#333]', stripe: 'bg-[#FFE600]' },
    magalu:       { label: 'Magalu',        color: 'text-blue-600',   bg: 'bg-[#0072d9]',  textColor: 'text-white', stripe: 'bg-[#0072d9]' },
    shein:        { label: 'Shein',         color: 'text-foreground', bg: 'bg-foreground',  textColor: 'text-background', stripe: 'bg-foreground' },
    outro:        { label: 'Ver produto',   color: 'text-muted',      bg: 'bg-muted',       textColor: 'text-white', stripe: 'bg-muted' },
}

interface StoreCardProps {
    product: StoreProduct
    compact?: boolean
    /** Cartão das páginas da Loja: foto inteira sobre branco, nota e vendidos juntos e botão com o nome da loja. */
    vitrine?: boolean
    /** Cartão em linha (foto à esquerda, texto e botão "Ver oferta" sempre visível à direita): produto isolado no meio do artigo. */
    linha?: boolean
    /** Página/vitrine onde o card aparece (ex.: "artista:jisoo-kim") — base do ranking por CTR. */
    contexto?: string
    /** Posição do cartão dentro do bloco, começando em 1. Vai no clique para medir topo contra fim da prateleira. */
    posicao?: number
    /** Ficha de empresa/comida que linkou este produto via `linked_products` — fecha o loop loja→acervo. */
    link?: ProductLink
}


export function StoreCard({ product, compact = false, vitrine = false, linha = false, contexto = 'loja', posicao, link }: StoreCardProps) {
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

    if (!acf.affiliate_url) return null

    const registrarClique = () => {
        trackProductClick({ productId: product.id, store, contexto, descoberta: product.descoberta, posicao })
        registrarInteresse({ id: product.id, categoria: acf.category })
    }

    if (linha) {
        return (
            <a href={acf.affiliate_url} target="_blank" rel="noopener noreferrer sponsored"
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
                        <span className="absolute left-1 top-1 bg-foreground px-1.5 py-0.5 font-mono text-[10px] font-black tabular-nums text-background">-{desconto}%</span>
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
            </a>
        )
    }

    if (compact) {
        return (
            <a href={acf.affiliate_url} target="_blank" rel="noopener noreferrer sponsored"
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
            </a>
        )
    }

    const chamada = chamadaDaLoja(acf.store)

    // Prateleiras espalhadas pelo site usam o mesmo cartão da Loja; só o botão é cheio (chama mais o clique).
    if (!compact && !linha) {
        const zoom = zoomDaFoto(product.id)
        const nota = acf.rating && acf.rating > 0 ? acf.rating.toFixed(1).replace('.', ',') : null
        // Cabe na linha do celular: "10399 vendidos" saía cortado.
        const total = Number(vendidos)
        const quantos = total >= 1000 ? `${Math.floor(total / 1000)} mil+` : vendidos
        // Cada informação tem posição fixa, ocupada ou não: preço e botão ficam na mesma altura em todos os cartões.
        const faixa = /^a partir de (.+)$/i.exec(acf.price ?? '')
        // Só o que o histórico de preços prova: queda recente, menor preço em N dias ou quanto está abaixo da média de 30 dias.
        const destaque = queda ? `Caiu ${queda.percentual}%`
            : leitura.menorHaDias !== null && leitura.menorHaDias >= 30 ? `Menor preço em ${leitura.menorHaDias} dias`
            : menorPreco ? 'Menor preço em 30 dias'
            : leitura.abaixoDaMedia ? `R$ ${leitura.abaixoDaMedia.reais} abaixo da média`
            : null
        const dicaDestaque = !queda && !menorPreco && leitura.abaixoDaMedia ? `R$ ${leitura.abaixoDaMedia.reais} abaixo da média dos últimos 30 dias` : undefined
        const visto = product.precoVistoEm ? `visto em ${product.precoVistoEm}` : null
        const era = queda && !visto ? ` (era ${queda.de.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })})` : ''
        return (
            <div className={`relative flex h-full flex-col overflow-hidden rounded-xl border bg-background shadow-[0_2px_10px_-4px_rgba(0,0,0,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.45)] ${acf.featured && !vitrine ? 'border-accent/60' : 'border-border'}`}>
                <a href={acf.affiliate_url} target="_blank" rel="noopener noreferrer sponsored" title={`${chamada} (link externo)`} onClick={registrarClique}
                    className="group flex flex-1 flex-col">
                    <div className="relative aspect-square overflow-hidden bg-white">
                        {acf.image_url ? (
                            // Foto com zoom (revendedora) precisa cobrir o quadro; as demais aparecem inteiras.
                            <Image src={acf.image_url} alt={name} fill sizes="(max-width: 640px) 45vw, (max-width: 1280px) 30vw, 260px"
                                className={zoom ? `object-cover ${zoom}` : 'object-contain p-2'} />
                        ) : (
                            <div className="flex h-full w-full items-end bg-linear-to-br from-foreground/90 to-foreground/70 p-3">
                                <span className="line-clamp-4 text-sm font-black uppercase leading-tight text-background/60">{name}</span>
                            </div>
                        )}
                        <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
                            {(desconto ?? queda?.percentual) != null && <span style={{ backgroundColor: COR.desconto }} className="rounded-sm px-2 py-1 text-[12px] font-black tabular-nums leading-none text-white">-{desconto ?? queda?.percentual}%</span>}
                            {badgeTexto && <span style={{ backgroundColor: COR.frete }} className="rounded-sm px-1.5 py-1 text-[10px] font-black uppercase leading-none tracking-wide text-white">{badgeTexto}</span>}
                            {novo && <span className="rounded-md bg-accent-a11y px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-white">Novo</span>}
                        </div>
                    </div>
                    <div className="flex flex-1 flex-col border-t border-border/60 px-3 pb-3 pt-2.5">
                        <span className="line-clamp-2 h-[2.75em] text-[14px] font-semibold leading-snug text-foreground group-hover:text-accent">{name}</span>
                        <span className="mt-1 flex h-4 items-center gap-1 overflow-hidden whitespace-nowrap text-[12px] text-muted">
                            {nota && <><Star className="h-3 w-3 shrink-0 fill-amber-400 text-amber-400" />{nota}</>}
                            {nota && vendidos ? <span aria-hidden>·</span> : null}
                            {vendidos ? <span className="truncate">{quantos} vendidos</span> : null}
                        </span>
                        <div className="mt-auto pt-2.5">
                            <span className="block h-4 text-[11px] font-medium leading-4 text-muted">{faixa ? 'a partir de' : ''}</span>
                            <div className="flex h-7 items-baseline gap-x-1.5 overflow-hidden whitespace-nowrap">
                                {acf.price && <span className="text-[20px] font-black leading-7 tracking-tight tabular-nums text-accent-a11y sm:text-[22px]">{faixa ? faixa[1] : acf.price}</span>}
                                {/* Só risca quando há desconto real: havia "preço antigo" menor que o atual (R$ 29,99 com 25,99 riscado). */}
                                {desconto !== null && <span className="truncate text-[12px] text-muted line-through">{acf.original_price}</span>}
                            </div>
                            <span className="block h-4 truncate text-[11px] leading-4 text-muted" title={dicaDestaque}>
                                {destaque && <span style={{ color: COR.preco }} className="font-bold">{destaque}{era}</span>}
                                {destaque && visto ? ' · ' : ''}{visto}
                            </span>
                            <span className={`mt-2.5 flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-1 text-[12px] font-bold transition group-hover:brightness-95 sm:text-[13px]`} style={{ backgroundColor: COR.compra, color: COR.texto }}>
                                {chamada} <ExternalLink className="hidden h-3.5 w-3.5 shrink-0 sm:block" aria-hidden />
                            </span>
                        </div>
                    </div>
                </a>
                {/* Sobre a foto, e não numa linha própria: numa linha ele subia o botão só nos cartões que têm marca. */}
                {link && (
                    <Link href={link.type === 'company' ? `/empresas/${link.slug}` : `/comidas/${link.slug}`}
                        className="absolute right-2 top-2 max-w-[70%] truncate rounded-full border border-black/10 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#a80f57] hover:underline">
                        {link.type === 'company' ? <Building2 className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden /> : <Utensils className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden />}<span className="hidden sm:inline">Sobre </span>{link.title}
                    </Link>
                )}
            </div>
        )
    }

    return (
        <div className={`relative flex h-full flex-col p-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.35)] ${
                acf.featured
                    ? 'border-2 border-accent/70 bg-accent-a11y/4 hover:border-accent'
                    : 'border border-border/60 bg-background hover:border-accent/50'
            }`}>
        <span className={`absolute inset-y-0 left-0 w-1 ${cfg.stripe}`} aria-hidden="true" />
        <a href={acf.affiliate_url} target="_blank" rel="noopener noreferrer sponsored"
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
