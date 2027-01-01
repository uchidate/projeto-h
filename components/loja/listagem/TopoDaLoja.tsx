import { Search } from 'lucide-react'
import { SITE_NAME } from '@/lib/constants/site'
import type { ParamsLoja } from '@/lib/wordpress/store-filtro'

interface Props {
    sp: ParamsLoja
    totalProdutos: number
    hasActive: boolean
    buscasPopulares: string[]
}

/** Topo enxuto: título, busca, buscas populares e o aviso de afiliado. */
export function TopoDaLoja({ sp, totalProdutos, hasActive, buscasPopulares }: Props) {
    return (
        <section className="border-b border-border bg-background">
            <div className="page-wrap flex flex-col gap-3 pb-4 pt-5 sm:pt-6 lg:flex-row lg:items-center lg:gap-8">
                <h1 className="shrink-0 font-[family-name:var(--font-playfair)] text-[34px] font-bold leading-none sm:text-[44px]">
                    Loja<span className="text-accent">.</span>
                    <span className="ml-3 font-sans text-[13px] font-semibold text-muted">{totalProdutos} produtos</span>
                </h1>
            <div className="min-w-0 lg:max-w-2xl lg:flex-1">
                <form role="search" className="flex h-[52px] items-center rounded-md border-2 border-foreground bg-background pl-4 pr-1 transition-colors focus-within:border-accent-a11y">
                    <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden />
                    {sp.categoria && <input type="hidden" name="categoria" value={sp.categoria} />}
                {sp.loja && <input type="hidden" name="loja" value={sp.loja} />}
                {sp.ofertas === '1' && <input type="hidden" name="ofertas" value="1" />}
                {sp.queda === '1' && <input type="hidden" name="queda" value="1" />}
                {sp.ordem && <input type="hidden" name="ordem" value={sp.ordem} />}
                {sp.frete === '1' && <input type="hidden" name="frete" value="1" />}
                {sp.preco && <input type="hidden" name="preco" value={sp.preco} />}
                    <input name="busca" type="search" aria-label="Buscar na loja" defaultValue={sp.busca ?? ''} placeholder="Busque por grupo, álbum, photocard ou skincare"
                        className="h-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-3 text-[15px] shadow-none ring-0 text-foreground placeholder:text-muted focus:outline-hidden" />
                    {hasActive && (
                        <a href="/pt/loja" className="mr-1.5 flex h-9 shrink-0 items-center rounded-md px-3 text-[13px] font-semibold text-muted transition-colors hover:bg-surface hover:text-accent-a11y">Limpar</a>
                    )}
                    <button type="submit" className="h-10 shrink-0 rounded-sm bg-accent-a11y px-6 text-[13px] font-bold uppercase tracking-[0.08em] text-white transition hover:brightness-110">Buscar</button>
                </form>
                {buscasPopulares.length > 0 && (
                    <p className="no-scrollbar mt-2 flex items-center gap-2 overflow-x-auto whitespace-nowrap text-[12px] text-muted">
                        <span className="shrink-0 font-semibold">Mais procurados:</span>
                        {buscasPopulares.map(n => (
                            <a key={n} href={`/pt/loja?busca=${encodeURIComponent(n)}`} className="shrink-0 rounded-sm border border-border bg-background px-2.5 py-0.5 font-semibold text-foreground-subtle transition-colors hover:border-accent-a11y hover:text-accent-a11y">{n}</a>
                        ))}
                    </p>
                )}
            </div>
                <p className="text-[11.5px] leading-snug text-foreground-subtle lg:ml-auto lg:max-w-64 lg:text-right">
                    Links de afiliado: o {SITE_NAME} pode receber uma comissão, sem custo extra para você.
                </p>
            </div>
        </section>
    )
}
