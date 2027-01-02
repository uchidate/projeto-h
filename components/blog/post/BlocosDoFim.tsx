import Link from '@/components/i18n/LocalizedLink'
import { StoreCard } from '@/components/loja/StoreCard'
import type { StoreProduct } from '@/lib/wordpress/store'
import { catStyleTema as catStyle } from '@/lib/blog/catStyle'
import type { getWPTerms } from '@/lib/utils'

interface Props {
    shopProducts: StoreProduct[]
    categories: ReturnType<typeof getWPTerms>
    slug: string
}

/** Vitrine "Achados" e as categorias do artigo, no fim da lateral. */
export function BlocosDoFim({ shopProducts, categories, slug }: Props) {
    return (
        <>
            {shopProducts.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-border bg-surface">
                    <div className="flex items-center justify-between border-b border-border/60 px-3 py-2.5">
                        <p className="text-caption font-black uppercase tracking-widest text-muted">Achados</p>
                        <Link href="/loja" className="text-caption flex items-center gap-0.5 font-bold text-accent hover:underline">Ver tudo →</Link>
                    </div>
                    <div className="flex flex-col gap-2 p-2.5">
                        {shopProducts.slice(0, 3).map((p, i) => <StoreCard key={p.id} product={p} posicao={i + 1} compact contexto={`blog:${slug}`} />)}
                    </div>
                    <p className="border border-x-0 border-t-0 border-accent/20 bg-accent/4 px-3 py-2 text-[10px] leading-relaxed text-muted">
                        <strong className="text-foreground">Publicidade afiliada:</strong> podemos receber comissão por compras feitas por links desta vitrine, sem custo extra para você.
                    </p>
                </div>
            )}

            {categories.length > 1 && (
                <div className="rounded-md border border-border bg-surface p-4">
                    <p className="mb-3 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">Categorias</p>
                    <div className="flex flex-wrap gap-1.5">
                        {categories.map(c => {
                            const cs2 = catStyle(c.slug)
                            return (
                                <Link key={c.id} href={`/blog?category=${c.slug}`}
                                    className="px-2 py-0.5 text-[11px] font-semibold transition-colors hover:brightness-95"
                                    style={{ color: cs2.color, backgroundColor: cs2.bg }}>
                                    {c.name}
                                </Link>
                            )
                        })}
                    </div>
                </div>
            )}
        </>
    )
}
