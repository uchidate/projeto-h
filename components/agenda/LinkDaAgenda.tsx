'use client'

import { LinkExterno } from '@/components/ui/LinkExterno'
import type { ReactNode } from 'react'
import Link from '@/components/i18n/LocalizedLink'
import { trackAgendaAcao, type AcaoDaAgenda, type OndeNaAgenda } from '@/lib/analytics'

interface Props {
    href: string
    acao: AcaoDaAgenda
    onde: OndeNaAgenda
    tipo?: string
    /** Link para fora (ingressos): abre em outra aba e não passa autoridade. */
    externo?: boolean
    className?: string
    children: ReactNode
}

/** Link das listas de shows, que são desenhadas no servidor: só ele precisa ser cliente, para medir o clique. */
export function LinkDaAgenda({ href, acao, onde, tipo, externo = false, className, children }: Props) {
    const medir = () => trackAgendaAcao({ acao, onde, tipo })
    if (externo) {
        return <LinkExterno tipo="nofollow" href={href} onClick={medir} className={className}>{children}</LinkExterno>
    }
    return <Link href={href} onClick={medir} className={className}>{children}</Link>
}
