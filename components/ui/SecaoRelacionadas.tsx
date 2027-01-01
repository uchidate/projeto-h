import type { ReactNode } from 'react'
import Link from '@/components/i18n/LocalizedLink'
import { BlockHeader } from '@/components/blocks/BlockHeader'

interface Props {
    titulo: ReactNode
    /** Colunas da grade: cada ficha escolhe a densidade que o cartão pede. */
    grade: string
    verTodosHref: string
    verTodosRotulo: ReactNode
    children: ReactNode
}

/** Bloco "Relacionadas" das fichas: título, grade de cartões e o link "Ver todos". O cartão é de cada ficha. */
export function SecaoRelacionadas({ titulo, grade, verTodosHref, verTodosRotulo, children }: Props) {
    return (
        <>
            <BlockHeader size="sm" title={titulo} />
            <div className={`grid gap-4 ${grade}`}>{children}</div>
            <div className="mt-6">
                <Link href={verTodosHref} className="font-mono text-[12px] font-semibold text-muted transition-colors hover:text-foreground">
                    {verTodosRotulo}
                </Link>
            </div>
        </>
    )
}

/** Selo "🛍️ Na loja" dos cartões de ficha. */
export function SeloNaLoja({ children, className = '' }: { children: ReactNode; className?: string }) {
    return <p className={`font-mono text-[10px] font-semibold text-accent ${className}`}>🛍️ {children}</p>
}
