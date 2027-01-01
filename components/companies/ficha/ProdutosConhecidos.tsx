import { stripHtml } from '@/lib/utils'
import type { StoreProduct } from '@/lib/wordpress/store'
import { ProdutoConhecidoTile } from '@/components/companies/ProdutoConhecidoTile'
import { nucleoProduto, semAcento, type Ui } from './comum'

interface Props {
    products: { name: string; image: string | null }[]
    vitrine: StoreProduct[]
    indEmoji: string
    slug: string
    ui: Ui
}

/** Produtos mais conhecidos — abre as ofertas da loja sem sair da página. */
export function ProdutosConhecidos({ products, vitrine, indEmoji, slug, ui }: Props) {
    return (
        <div className="border-b border-border/40 bg-surface/20">
            <div className="page-wrap py-6">
                <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-4">{ui('knownProducts')}</h2>
                <div className="flex gap-3 overflow-x-auto overflow-y-visible pb-1 scrollbar-none">
                    {products.map(p => {
                        const nucleo = nucleoProduto(p.name)
                        const ofertas = vitrine
                            .filter(v => {
                                const titulo = semAcento(stripHtml(v.title.rendered))
                                return nucleo.length > 0 && nucleo.every(w => titulo.includes(w))
                            })
                            .filter(v => v.acf.affiliate_url)
                            .map(v => ({
                                id: v.id,
                                nome: stripHtml(v.title.rendered),
                                image: v.acf.image_url,
                                price: v.acf.price,
                                store: v.acf.store ?? 'outro',
                                href: v.acf.affiliate_url!,
                            }))
                        return (
                            <ProdutoConhecidoTile key={p.name} name={p.name} image={p.image} emoji={indEmoji}
                                ofertas={ofertas} contexto={`empresa:${slug}`} />
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
