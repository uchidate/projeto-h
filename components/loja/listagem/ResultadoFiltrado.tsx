import { StoreCard } from '@/components/loja/StoreCard'
import { VitrineVista } from '@/components/ui/VitrineVista'
import type { getStoreProductsDaLoja } from '@/lib/wordpress/store'
import type { getProductLinksMap } from '@/lib/wordpress/productLinks'
import { GRADE } from './comum'

type Produtos = Awaited<ReturnType<typeof getStoreProductsDaLoja>>
type Links = Awaited<ReturnType<typeof getProductLinksMap>>

/** Resultado de busca ou filtro, sem agrupar por categoria. */
export function ResultadoFiltrado({ filtered, productLinks }: { filtered: Produtos; productLinks: Links }) {
    return (
        <section className="rounded-md border border-border border-t-2 border-t-foreground bg-background p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <p className="text-[12px] text-muted">{filtered.length} produto{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}</p>
            </div>
            <VitrineVista contexto="loja:filtro" produtoIds={filtered.slice(0, 8).map(p => p.id)} className={GRADE}>
                {filtered.map((p, i) => <StoreCard key={p.id} product={p} vitrine posicao={i + 1} contexto="loja:filtro" link={productLinks.get(p.id)} />)}
            </VitrineVista>
        </section>
    )
}
