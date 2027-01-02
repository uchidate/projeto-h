'use client'

import { trackProductClick } from '@/lib/analytics'
import type { StoreProduct } from '@/lib/wordpress/store'
import type { ProductLink } from '@/lib/wordpress/productLinks'
import { registrarInteresse } from '@/lib/loja/interesses'
import { dadosDoCartao } from './store-card/comum'
import { CartaoCompacto } from './store-card/CartaoCompacto'
import { CartaoDeVitrine } from './store-card/CartaoDeVitrine'
import { CartaoEmLinha } from './store-card/CartaoEmLinha'
import { CartaoPadrao } from './store-card/CartaoPadrao'

export { STORE_CONFIG } from './store-card/comum'

interface StoreCardProps {
    product: StoreProduct
    compact?: boolean
    /** Cartão das páginas da Loja: foto inteira sobre branco, nota e vendidos juntos e botão com o nome da loja. */
    vitrine?: boolean
    /** Cartão em linha (foto à esquerda, texto e botão "Ver oferta" sempre visível à direita): produto isolado no meio do artigo. */
    linha?: boolean
    /** Página/vitrine onde o card aparece (ex.: "artista:jisoo-kim") — base do ranking por CTR. */
    contexto?: string
    /** Posição do cartão dentro do bloco, começando em 1. Vai no clique para medir topo contra fim da prateleira. */
    posicao?: number
    /** Ficha de empresa/comida que linkou este produto via `linked_products` — fecha o loop loja→acervo. */
    link?: ProductLink
}


export function StoreCard({ product, compact = false, vitrine = false, linha = false, contexto = 'loja', posicao, link }: StoreCardProps) {
    const dados = dadosDoCartao(product)
    const { acf, store } = dados

    if (!acf.affiliate_url) return null
    const url = acf.affiliate_url

    const registrarClique = () => {
        trackProductClick({ productId: product.id, store, contexto, descoberta: product.descoberta, posicao })
        registrarInteresse({ id: product.id, categoria: acf.category })
    }

    if (linha) return <CartaoEmLinha product={product} dados={dados} url={url} registrarClique={registrarClique} />
    if (compact) return <CartaoCompacto product={product} dados={dados} url={url} registrarClique={registrarClique} />
    // Prateleiras espalhadas pelo site usam o mesmo cartão da Loja; só o botão é cheio (chama mais o clique).
    if (!compact && !linha) return <CartaoDeVitrine product={product} dados={dados} url={url} registrarClique={registrarClique} vitrine={vitrine} link={link} />
    return <CartaoPadrao product={product} dados={dados} url={url} registrarClique={registrarClique} link={link} />
}
