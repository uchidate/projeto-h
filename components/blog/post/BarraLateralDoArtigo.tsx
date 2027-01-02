import type { ReactNode } from 'react'
import { BlogToc } from '@/components/blog/BlogToc'
import { ArticleSidebarAd } from '@/components/blog/ArticleSidebarAd'
import { LojaDeslizante } from '@/components/loja/LojaDeslizante'
import { ADSENSE } from '@/lib/config/ads'
import type { StoreProduct } from '@/lib/wordpress/store'

interface Props {
    headings: React.ComponentProps<typeof BlogToc>['headings']
    mins: number
    blocosFinais: ReactNode
    deslizante: StoreProduct
    slug: string
}

/** A lateral do computador: índice e anúncio que acompanham a rolagem, e a vitrine no fim. */
export function BarraLateralDoArtigo({ headings, mins, blocosFinais, deslizante, slug }: Props) {
    return (
            <aside aria-label="Informações do artigo" className="hidden xl:flex xl:flex-col">
                {/* Só o índice e o anúncio acompanham a rolagem, sem caixa com rolagem interna; o índice vem primeiro. */}
                {/* O invólucro `flex-1` é o limite da parte fixa: um sticky só para no fim do seu pai, e com o pai
                    sendo a coluna inteira o anúncio descia por cima da vitrine de achados do rodapé da lateral
                    (até 170px de sobreposição medidos em 1440×900). Com o invólucro, ele para onde o bloco final começa. */}
                <div className="flex-1">
                <div className="flex flex-col gap-4" style={{ position: 'sticky', top: 'calc(var(--site-sticky-top, 92px) + var(--section-bar-h, 44px) + 36px + 8px)' }}>
                    {/* O topo fixo do site ocupa ~284px: índice (~210) + 300×250 só cabem com janela de 800px ou mais.
                        Abaixo disso o índice desce e o anúncio fica sozinho na parte fixa. */}
                    {headings.length > 2 && (
                        <div className="rounded-md border border-border bg-surface p-4 [@media(max-height:799px)]:hidden">
                            <BlogToc headings={headings} minutos={mins} />
                        </div>
                    )}
                    {ADSENSE.slots.article_sidebar && (
                        <ArticleSidebarAd slot={ADSENSE.slots.article_sidebar} readingMinutes={mins} alturaAlta={1150} />
                    )}
                </div>
                </div>
                <div className="mt-auto flex flex-col gap-4 pt-10">
                    {headings.length > 2 && (
                        <div className="hidden rounded-md border border-border bg-surface p-4 [@media(max-height:799px)]:block">
                            <BlogToc headings={headings} minutos={mins} />
                        </div>
                    )}
                    {blocosFinais}
                    <LojaDeslizante product={deslizante} bloco="artigo-loja-deslizante" contexto={`blog:${slug}:deslizante`} />
                </div>
            </aside>
    )
}
