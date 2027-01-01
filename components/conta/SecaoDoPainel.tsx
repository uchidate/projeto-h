import type { ReactNode } from 'react'
import Link from '@/components/i18n/LocalizedLink'
import { BlockHeader } from '@/components/blocks/BlockHeader'

const LINK_CLASSE = 'font-mono text-[11px] text-accent hover:underline uppercase tracking-[0.06em]'

/** Link pequeno de canto de seção ("Ver todos →"). */
export function LinkDeSecao({ href, children }: { href: string; children: ReactNode }) {
    return <Link href={href} className={LINK_CLASSE}>{children}</Link>
}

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
