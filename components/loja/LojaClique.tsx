'use client'
import { LinkExterno } from '@/components/ui/LinkExterno'
import type { ReactNode } from 'react'
import { trackProductClick } from '@/lib/analytics'

/** Link de afiliado com o clique medido; permite usar cartões de produto em componentes de servidor. */
export function LojaClique({ href, productId, store, contexto, posicao, className, children }: { href: string; productId: number; store: string; contexto: string; posicao?: number; className?: string; children: ReactNode }) {
    return (
        <LinkExterno tipo="patrocinado" href={href} className={className}
            onClick={() => trackProductClick({ productId, store, contexto, posicao })}>
            {children}
        </LinkExterno>
    )
}
