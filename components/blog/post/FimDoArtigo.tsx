import type { WPPost } from '@/lib/wordpress/types'
import type { StoreProduct } from '@/lib/wordpress/store'
import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import { BlogContinuar } from '@/components/blog/BlogContinuar'
import { BlogPerfilPrincipal } from '@/components/blog/BlogPerfilPrincipal'
import { ShopRelatedSection } from '@/components/loja/ShopRelatedSection'
import { CaixaDoAutor } from '../CaixaDoAutor'
import { LeiaTambem } from '../LeiaTambem'
import type { EntidadeDoCard } from '@/components/blog/BlogEntityCard'

interface Props {
    post: WPPost
    perfilPrincipal: EntidadeDoCard | null
    primaryGroupColor: string | null
    moreRelatedPosts: WPPost[]
    fechamentoNovo: boolean
    catSlug?: string
    origemLoja: string | null
    guiaDeProduto: boolean
    shopProducts: StoreProduct[]
    semAnuncioDeSugestao: boolean
    assinatura: string
    coluna: boolean
    wasUpdated: boolean
}

/** Do perfil citado até a caixa do autor: fechamento, loja, anúncio e autoria. */
export function FimDoArtigo({ post, perfilPrincipal, primaryGroupColor, moreRelatedPosts, fechamentoNovo, catSlug, origemLoja, guiaDeProduto, shopProducts, semAnuncioDeSugestao, assinatura, coluna, wasUpdated }: Props) {
    return (
        <>
            {/* Perfil de quem a matéria cita */}
            {perfilPrincipal && (
                <div className="mx-4 mt-6 mb-4 sm:mx-6 sm:mt-8 lg:mx-8">
                    <BlogPerfilPrincipal entidade={perfilPrincipal} color={primaryGroupColor} />
                </div>
            )}
            {/* Fechamento logo depois do texto (2026-11-18): no fim da página, abaixo da loja, do anúncio,
                do autor e do quiz, só ~19% dos leitores chegavam até ele (rolagem ≥75%), embora seja o bloco
                de recirculação com melhor taxa de clique (~6%). Mantém o experimento por artigo (id par/ímpar). */}
            {moreRelatedPosts.length > 0 && fechamentoNovo && (
                <BlogContinuar atual={post} candidatos={moreRelatedPosts} verMaisHref={catSlug ? `/blog?category=${catSlug}` : '/blog'} />
            )}
            {moreRelatedPosts.length > 0 && !fechamentoNovo && (
                <LeiaTambem posts={moreRelatedPosts} categoriaSlug={catSlug} />
            )}

            {/* Loja do fim abaixo do fechamento: quase nenhum clique em 28 dias (os cliques de produto
                em artigo vêm do cartão deslizante e da prateleira dentro do texto). */}
            {/* Começa depois dos três da faixa do meio, que o leitor já viu; os três voltam no fim da fila. */}
            <ShopRelatedSection bloco="artigo-loja" title={origemLoja ? `Mais de ${origemLoja} na loja` : 'Mais do mesmo assunto'}
                products={guiaDeProduto ? shopProducts : [...shopProducts.slice(3), ...shopProducts.slice(0, 3)]} />

            {ADSENSE.slots.post_suggestion && !semAnuncioDeSugestao && (
                <div className="mx-4 my-6 sm:mx-6 lg:mx-8">
                    <AdSlotInline
                        slot={ADSENSE.slots.post_suggestion}
                        layout="feed"
                        analyticsPlacement="article_post_suggestion"
                    />
                </div>
            )}

            {/* Author box */}
            <CaixaDoAutor assinatura={assinatura} coluna={coluna} date={post.date} modified={post.modified} wasUpdated={wasUpdated} />
        </>
    )
}
