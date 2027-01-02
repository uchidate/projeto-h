import { LojaEmLinha } from '@/components/loja/LojaEmLinha'
import { getPrateleiraDaObra } from '@/lib/wordpress/vitrine'

/** A vitrine dos especiais: a mesma prateleira da ficha da série, medida à parte. Loja fora do ar não derruba a página. */
export async function LojaDoEspecial({ dorama, contexto, className }: { dorama: string; contexto: string; className?: string }) {
    const prateleira = await getPrateleiraDaObra({ tituloObra: dorama, artistIds: [], comidas: [], contexto, limit: 3 })
        .catch(() => null)
    if (!prateleira) return null
    return (
        <LojaEmLinha products={prateleira.produtos} motivos={prateleira.motivos} bloco="movimento-loja" contexto={contexto}
            title={`Para maratonar ${dorama}`} className={className} />
    )
}
