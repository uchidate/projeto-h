import type { ReactNode } from 'react'
import { BlockHeader } from '@/components/blocks/BlockHeader'

/** Seção do painel da conta: o mesmo cabeçalho do resto do site (BlockHeader), com a ação à direita. */
export function SecaoDoPainel({ eyebrow, title, id, acao, children }: {
    eyebrow: string
    title: string
    id?: string
    acao?: ReactNode
    children: ReactNode
}) {
    return (
        <section id={id}>
            <BlockHeader eyebrow={eyebrow} title={title} action={acao} size="sm" tone="muted" />
            {children}
        </section>
    )
}

export { LinkDeSecao } from '@/components/ui/LinkDeSecao'
