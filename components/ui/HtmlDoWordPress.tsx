import type { ElementType, HTMLAttributes } from 'react'

type Props = Omit<HTMLAttributes<HTMLElement>, 'dangerouslySetInnerHTML' | 'children'> & {
    /** HTML que veio do WordPress (texto de ficha, artigo, legenda…). */
    html: string
    /** Elemento que envolve o HTML. Padrão: `div`. */
    tag?: ElementType
}

/**
 * O único lugar do site que insere HTML do WordPress na página (`dangerouslySetInnerHTML`).
 *
 * O texto vem do editor do WordPress, que é confiável hoje, mas é uma fronteira: se o WordPress ou uma
 * conta de editor for comprometido, o que entra aqui vira código na página de todo visitante. Ter um
 * ponto só deixa auditar e, quando for o caso, sanitizar (lista de tags e atributos permitidos) uma
 * vez, em vez de em 20 lugares. Um teste (`HtmlDoWordPress.guard.test.ts`) barra o uso direto
 * de `dangerouslySetInnerHTML` fora deste componente e de alguns poucos arquivos que inserem JSON-LD,
 * CSS ou scripts do próprio site, que não vêm do WordPress.
 *
 * Hoje não altera o HTML: só centraliza.
 */
export function HtmlDoWordPress({ html, tag: Tag = 'div', ...rest }: Props) {
    return <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />
}
