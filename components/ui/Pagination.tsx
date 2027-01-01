import type { ReactNode } from 'react'
import Link from '@/components/i18n/LocalizedLink'

interface Props {
    currentPage: number
    totalPages: number
    /** Gera a URL de cada página: recebe o número e devolve o endereço. */
    buildHref: (page: number) => string
    /** Nome da navegação para leitor de tela. */
    ariaLabel?: string
    /** Texto de leitor de tela das setas. */
    labels?: { prev: string; next: string }
    /** Linha de resumo sob os números (ex.: "1.234 matérias · página 2 de 9"). */
    resumo?: ReactNode
    className?: string
}

/** Até 7 páginas aparecem todas; com mais, a 1ª, a última e uma janela de 5 em volta da atual, com reticências. */
export function janelaDePaginas(currentPage: number, totalPages: number): (number | '…')[] {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
    const pages: (number | '…')[] = [1]
    const start = Math.max(2, currentPage - 2)
    const end = Math.min(totalPages - 1, currentPage + 2)
    if (start > 2) pages.push('…')
    for (let i = start; i <= end; i++) pages.push(i)
    if (end < totalPages - 1) pages.push('…')
    pages.push(totalPages)
    return pages
}

const CAIXA = 'inline-flex min-h-11 min-w-11 items-center justify-center px-3 text-center text-[12px] font-semibold transition-all sm:min-h-9 sm:min-w-9'
const SETA = `${CAIXA} border border-border text-muted hover:border-foreground hover:text-foreground`

/** A paginação de todas as listagens: setas, números com a atual marcada e, se quiser, uma linha de resumo. */
export function Pagination({ currentPage, totalPages, buildHref, ariaLabel = 'Paginação', labels = { prev: 'Página anterior', next: 'Próxima página' }, resumo, className = 'mt-10' }: Props) {
    if (totalPages <= 1) return null
    return (
        <nav aria-label={ariaLabel} className={`flex flex-wrap items-center justify-center gap-1.5 ${className}`}>
            {currentPage > 1 && (
                <Link href={buildHref(currentPage - 1)} aria-label={labels.prev} className={SETA}>←</Link>
            )}
            {janelaDePaginas(currentPage, totalPages).map((p, i) =>
                p === '…'
                    ? <span key={`e${i}`} className="px-1 text-[12px] text-muted/40">…</span>
                    : <Link key={p} href={buildHref(p)} aria-current={p === currentPage ? 'page' : undefined}
                        className={`${CAIXA} ${p === currentPage ? 'bg-foreground text-background' : 'border border-border text-muted hover:border-foreground hover:text-foreground'}`}>
                        {p}
                    </Link>
            )}
            {currentPage < totalPages && (
                <Link href={buildHref(currentPage + 1)} aria-label={labels.next} className={SETA}>→</Link>
            )}
            {resumo && <span className="mt-1 w-full text-center font-mono text-[10px] text-muted/50">{resumo}</span>}
        </nav>
    )
}
