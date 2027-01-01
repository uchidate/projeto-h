import type { ComponentProps } from 'react'
import { CartaoCompleto } from './CartaoCompleto'
import { CartaoDaFicha } from './CartaoDaFicha'
import { CartaoDaFormacao } from './CartaoDaFormacao'

/** Cartão de integrante de grupo: um endereço só, três variantes.
 *  - `completo`: grade de integrantes (ativos e ex) com dados no hover, signo, idade e posição;
 *  - `ficha`: seção "Integrantes" da ficha, com "ver rápido";
 *  - `formacao`: seção "Formação", com a situação (ativo ou ex). */
export type CartaoDeIntegranteProps =
    | ({ variante: 'completo' } & ComponentProps<typeof CartaoCompleto>)
    | ({ variante: 'ficha' } & ComponentProps<typeof CartaoDaFicha>)
    | ({ variante: 'formacao' } & ComponentProps<typeof CartaoDaFormacao>)

export function CartaoDeIntegrante(props: CartaoDeIntegranteProps) {
    switch (props.variante) {
        case 'completo': { const { variante, ...r } = props; void variante; return <CartaoCompleto {...r} /> }
        case 'ficha': { const { variante, ...r } = props; void variante; return <CartaoDaFicha {...r} /> }
        case 'formacao': { const { variante, ...r } = props; void variante; return <CartaoDaFormacao {...r} /> }
    }
}
