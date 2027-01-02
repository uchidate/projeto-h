'use client'

import { LinkExterno } from '@/components/ui/LinkExterno'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { Building2, ExternalLink, Star, Utensils } from 'lucide-react'
import { zoomDaFoto } from '@/lib/wordpress/fotoDeRevendedora'
import { CORES_DA_LOJA as COR } from '@/lib/loja/cores'
import type { ProductLink } from '@/lib/wordpress/productLinks'
import type { StoreProduct } from '@/lib/wordpress/store'
import type { DadosDoCartao } from './comum'
import { SeloDesconto } from './SeloDesconto'

interface Props {
    product: StoreProduct
    dados: DadosDoCartao
    url: string
    registrarClique: () => void
    vitrine: boolean
    link?: ProductLink
}

/** Cartão das prateleiras e da Loja: foto inteira sobre branco, nota e vendidos juntos e botão cheio. */
export function CartaoDeVitrine({ product, dados, url, registrarClique, vitrine, link }: Props) {
    const { acf, name, desconto, menorPreco, queda, novo, leitura, vendidos, badgeTexto, chamada } = dados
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
                <LinkExterno tipo="patrocinado" href={url} title={`${chamada} (link externo)`} onClick={registrarClique}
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
                            {(desconto ?? queda?.percentual) != null && <SeloDesconto percentual={(desconto ?? queda?.percentual) as number} tamanho="lg" tom="vitrine" />}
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
                </LinkExterno>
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
