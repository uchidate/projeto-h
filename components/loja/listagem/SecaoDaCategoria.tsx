import { StoreCard } from '@/components/loja/StoreCard'
import { VitrineVista } from '@/components/ui/VitrineVista'
import { formatCategory } from '@/lib/wordpress/store'
import type { getStoreProductsDaLoja } from '@/lib/wordpress/store'
import type { getProductLinksMap } from '@/lib/wordpress/productLinks'
import { CABECALHO_DE_SECAO, GRADE, ITENS_POR_CATEGORIA, ITENS_POR_CATEGORIA_CELULAR, TITULO_DE_SECAO } from './comum'

type Produtos = Awaited<ReturnType<typeof getStoreProductsDaLoja>>
type Links = Awaited<ReturnType<typeof getProductLinksMap>>

interface Props {
    cat: string
    items: Produtos
    cor: string
    hrefDaCategoria: string
    productLinks: Links
}

/** Uma categoria da loja sem filtro: os mais clicados e o "Ver todos". */
export function SecaoDaCategoria({ cat, items, cor, hrefDaCategoria, productLinks }: Props) {
    return (
                        <section key={cat} id={`categoria-${cat}`} style={{ borderTopColor: cor }} className="rounded-md border border-border border-t-4 bg-background p-4 sm:p-5">
                            <div className={CABECALHO_DE_SECAO}>
                                <h2 className={TITULO_DE_SECAO}><span className="mr-2 inline-block h-3 w-3 align-[-1px]" style={{ backgroundColor: cor }} aria-hidden />{formatCategory(cat)}</h2>
                                {items.length > ITENS_POR_CATEGORIA ? (
                                    <a href={hrefDaCategoria} className="hidden shrink-0 whitespace-nowrap rounded-sm border border-accent-a11y/40 bg-background px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] font-bold text-accent-a11y transition-colors hover:bg-accent-a11y hover:text-white lg:block">
                                        Ver todos os {items.length} →
                                    </a>
                                ) : (
                                    <span className="text-[12px] font-semibold text-muted">{items.length} produto{items.length !== 1 ? 's' : ''}</span>
                                )}
                            </div>
                            <VitrineVista contexto={`loja:categoria:${cat}`} produtoIds={items.slice(0, 8).map(p => p.id)} className={GRADE}>
                                {items.slice(0, ITENS_POR_CATEGORIA).map((p, i) => <div key={p.id} className={`[&>*]:h-full ${i >= ITENS_POR_CATEGORIA_CELULAR ? 'max-sm:hidden' : ''}`}><StoreCard product={p} vitrine posicao={i + 1} contexto={`loja:categoria:${cat}`} link={productLinks.get(p.id)} /></div>)}
                            </VitrineVista>
                            {items.length > ITENS_POR_CATEGORIA_CELULAR && (
                                <a href={hrefDaCategoria}
                                    className={`mt-4 h-11 ${items.length > ITENS_POR_CATEGORIA ? 'flex lg:hidden' : 'flex sm:hidden'} items-center justify-center rounded-full border border-border-strong text-[13px] font-bold text-foreground transition-colors hover:border-accent hover:text-accent`}>
                                    Ver todos os {items.length} de {formatCategory(cat)} →
                                </a>
                            )}
                        </section>
    )
}
