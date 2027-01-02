import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { ExternalLink, ShoppingBag } from 'lucide-react'
import type { StoreProduct } from '@/lib/wordpress/store'
import { calcularDesconto } from '@/lib/wordpress/store'
import { stripHtml } from '@/lib/utils'
import { LojaClique } from '@/components/loja/LojaClique'
import { VitrineVista } from '@/components/ui/VitrineVista'
import { garantirLoja } from '@/lib/wordpress/garantir-loja'
import { ROTULO_MOTIVO, type MotivoPrateleira } from '@/lib/wordpress/prateleira-obra'
import { chamadaDaLoja, nomeDaLoja } from '@/lib/wordpress/chamada-da-loja'
import { SeloDesconto } from '@/components/loja/store-card/SeloDesconto'

interface Props {
    products: StoreProduct[]
    /** Medição: `data-bloco` (quem vê e quem clica, por página). */
    bloco: string
    /** Identifica a vitrine no clique (ex.: "producao:vincenzo"). */
    contexto: string
    title?: string
    href?: string
    verTudoLabel?: string
    className?: string
    /** Por que cada produto está aqui (ficha de produção): vira selo no cartão. */
    motivos?: Record<number, MotivoPrateleira>
}

/**
 * Faixa de produtos para o MEIO da página, onde a prateleira grande do rodapé raramente chega.
 * Três cartões com foto, preço em destaque e selo de desconto; borda e brilho na cor do site
 * para sair do cinza da página. Não cobre conteúdo nem rola sozinha: o clique é escolha do leitor.
 * Some quando não há produto com link de afiliado.
 */
export function LojaEmLinha({ products, bloco, contexto, title = 'Da nossa Loja', href = '/loja', verTudoLabel = 'Ver loja', className = '', motivos }: Props) {
    const comLink = products.filter(p => p.acf.affiliate_url)
    // Sempre um cartão da Shopee quando o contexto tem: o clique dela vale 7 dias de compras (ver garantirLoja).
    const itens = garantirLoja(comLink.slice(0, 3), comLink, 'shopee')
    if (itens.length === 0) return null
    return (
        <aside data-bloco={bloco} aria-label={title}
            className={`rounded-xl border border-accent/40 bg-linear-to-b from-accent/10 to-surface p-3 shadow-[0_0_28px_-12px_var(--color-accent)] sm:p-4 ${className}`}>
            <div className="mb-3">
                <div className="flex items-center justify-between gap-3">
                    <p className="line-clamp-2 min-w-0 font-mono text-[11px] font-black uppercase tracking-[0.14em] text-accent"><ShoppingBag className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden />{title}</p>
                    <Link href={href} className="shrink-0 whitespace-nowrap text-[12px] font-bold text-accent hover:underline">{verTudoLabel} →</Link>
                </div>
                <p className="mt-1 text-[11px] leading-tight text-foreground-subtle">Links de afiliado: o HallyuHub pode receber comissão.</p>
            </div>
            {/* Celular: três cartões lado a lado (foto em cima), ~240 px de altura em vez de ~400 px empilhados. */}
            <VitrineVista contexto={contexto} produtoIds={itens.map(p => p.id)} className="grid grid-cols-3 gap-2 sm:gap-3">
                {itens.map((p, i) => {
                    const { acf } = p
                    const nome = stripHtml(p.title.rendered)
                    const desconto = calcularDesconto(acf.price, acf.original_price)
                    const faixa = /^a partir de (.+)$/i.exec(acf.price ?? '')
                    const motivo = motivos?.[p.id]
                    const selo = motivo && motivo !== 'maratona' ? ROTULO_MOTIVO[motivo] : null
                    return (
                        <LojaClique key={p.id} href={acf.affiliate_url!} productId={p.id} store={acf.store ?? 'outro'} contexto={contexto} posicao={i + 1}
                            className="group flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-background p-1.5 transition-colors hover:border-accent sm:p-3">
                            <span className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:gap-3">
                            <span className="relative aspect-square w-full shrink-0 overflow-hidden bg-surface sm:h-24 sm:w-24">
                                {acf.image_url && <Image src={acf.image_url} alt={nome} fill sizes="(min-width: 640px) 96px, 33vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />}
                                {desconto !== null && <SeloDesconto percentual={desconto} className="absolute left-0 top-0" />}
                                {selo && <span className="absolute inset-x-0 bottom-0 bg-foreground/80 px-1 py-0.5 text-center text-[10px] font-bold leading-tight text-background sm:hidden">{selo}</span>}
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col px-0.5 sm:px-0">
                                {selo && <span className="mb-0.5 hidden text-[10px] font-black uppercase tracking-wider text-accent sm:block">{selo}</span>}
                                <span className="line-clamp-2 text-[12px] font-semibold leading-snug sm:text-[13px]">{nome}</span>
                                {/* "a partir de" tem linha própria, ocupada ou não: preço e botão alinham entre os cartões. */}
                                <span className="mt-auto block pt-1">
                                    <span className="block h-4 text-[11px] font-medium leading-4 text-muted">{faixa ? 'a partir de' : ''}</span>
                                    <span className="flex h-6 items-baseline gap-x-1.5 overflow-hidden whitespace-nowrap">
                                        <span className="text-[15px] font-black leading-6 tabular-nums sm:text-lg">{faixa ? faixa[1] : acf.price}</span>
                                        {desconto !== null && acf.original_price && <span className="hidden truncate text-[12px] text-muted line-through sm:inline">{acf.original_price}</span>}
                                    </span>
                                </span>
                            </span>
                            </span>
                            {/* No celular só o nome da loja: três cartões lado a lado não comportam a frase. */}
                            <span className="flex h-9 items-center justify-center gap-1 whitespace-nowrap rounded-md border border-accent-a11y px-1 text-[11px] font-bold text-accent-a11y transition-colors group-hover:bg-accent-a11y group-hover:text-white sm:text-[13px]">
                                <span className="sm:hidden">{nomeDaLoja(acf.store) ?? 'Ver'}</span>
                                <span className="hidden sm:inline">{chamadaDaLoja(acf.store)}</span>
                                <ExternalLink size={12} className="shrink-0 max-sm:hidden" aria-hidden />
                            </span>
                        </LojaClique>
                    )
                })}
            </VitrineVista>
        </aside>
    )
}
