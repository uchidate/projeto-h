import type { AnchorHTMLAttributes } from 'react'

/**
 * Tipos de link externo e o `rel` de cada um. Todo link que abre em outra aba leva `noopener noreferrer`
 * (a aba nova não recebe `window.opener` nem o endereço de origem); o tipo acrescenta o que o Google e
 * os afiliados exigem.
 *
 * - `normal`: link editorial comum (fonte, rede social, site oficial).
 * - `nofollow`: link que não devemos endossar (fonte de terceiros sem revisão).
 * - `patrocinado`: link de afiliado ou de loja (`sponsored`), como pede o Google e a regra de comissão.
 * - `patrocinado-nofollow`: afiliado que também não queremos endossar.
 * - `perfil`: link para o perfil do próprio site em outra rede (`rel="me"`, verificação de identidade).
 */
export const REL_DO_LINK_EXTERNO = {
    normal: 'noopener noreferrer',
    nofollow: 'noopener noreferrer nofollow',
    patrocinado: 'noopener noreferrer sponsored',
    'patrocinado-nofollow': 'noopener noreferrer sponsored nofollow',
    perfil: 'noopener noreferrer me',
} as const

export type TipoDeLinkExterno = keyof typeof REL_DO_LINK_EXTERNO

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'target' | 'rel'> & {
    tipo?: TipoDeLinkExterno
}

/** Link que abre em outra aba, com o `rel` certo para o tipo. Não aceita `target` nem `rel` de fora, de propósito. */
export function LinkExterno({ tipo = 'normal', ...rest }: Props) {
    return <a {...rest} target="_blank" rel={REL_DO_LINK_EXTERNO[tipo]} />
}
