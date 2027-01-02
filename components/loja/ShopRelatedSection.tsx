import Link from '@/components/i18n/LocalizedLink'
import { ShoppingBag } from 'lucide-react'
import type { StoreProduct } from '@/lib/wordpress/store'
import { PrateleiraRotativa } from '@/components/loja/PrateleiraRotativa'

interface Shelf {
    title: string
    products: StoreProduct[]
    /** Vitrine específica (ex.: /loja/grupo/bts) — cai em /loja quando ausente. */
    href?: string
    /** Texto do link "ver tudo", já pensado pra reconhecer o contexto (não é genérico "ver loja"). */
    verTudoLabel?: string
    /** Identifica a prateleira no evento de clique (ex.: "artista:jisoo-kim"). */
    contexto?: string
}

interface Props extends Shelf {
    /** Segunda prateleira dentro da mesma faixa (ex.: produtos do grupo na página do integrante). Evita duas faixas idênticas grudadas. */
    secondary?: Shelf
    /** Nome do bloco para a medição (`data-bloco`): quem vê a vitrine e quem clica, por página. */
    bloco?: string
}

function ShelfBlock({ title, products, href = '/loja', verTudoLabel = 'Ver tudo na loja', contexto = 'loja' }: Shelf) {
    return (
        <div>
            <div className="mb-5 flex items-end justify-between gap-4">
                <h2 className="border-l-4 border-accent-a11y pl-3 text-[21px] font-black leading-tight tracking-[-0.03em] sm:text-[26px]">{title}</h2>
                <Link href={href} className="shrink-0 whitespace-nowrap rounded-full border border-accent-a11y/40 bg-background px-3.5 py-1.5 text-[12px] font-bold text-accent-a11y transition-colors hover:bg-accent-a11y hover:text-white sm:text-[13px]">
                    {verTudoLabel} →
                </Link>
            </div>
            <PrateleiraRotativa
                produtos={products.filter(p => !p.descoberta).slice(0, 10)}
                descobertas={products.filter(p => p.descoberta)}
                contexto={contexto}
            />
        </div>
    )
}

export function ShopRelatedSection({ title, products, href = '/loja', verTudoLabel = 'Ver tudo na loja', contexto, secondary, bloco }: Props) {
    const hasPrimary = products.some(p => !p.descoberta)
    const hasSecondary = !!secondary && secondary.products.some(p => !p.descoberta)
    if (!hasPrimary && !hasSecondary) return null

    // Sem produtos próprios mas com produtos do grupo: a prateleira do grupo assume o topo, não some.
    const primaryShelf = hasPrimary ? { title, products, href, verTudoLabel, contexto } : secondary!
    const extraShelf = hasPrimary ? (hasSecondary ? secondary : undefined) : undefined

    return (
        <div data-bloco={bloco} className="border-y-2 border-accent-a11y/30 bg-linear-to-b from-accent-a11y/10 via-surface-editorial to-background py-9 sm:py-11">
            <div className="page-wrap">
                <p className="mb-4 flex items-center gap-2 text-[11px] text-foreground-subtle">
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent-a11y px-2.5 py-0.5 font-mono text-[10px] font-black uppercase tracking-[0.12em] text-white"><ShoppingBag className="h-3 w-3" aria-hidden />Shop</span>
                    Links de afiliado: o HallyuHub pode receber uma comissão, sem custo extra para você.
                </p>
                <div className="space-y-8">
                    <ShelfBlock {...primaryShelf} />
                    {extraShelf && (
                        <div className="border-t border-border pt-8">
                            <ShelfBlock {...extraShelf} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
