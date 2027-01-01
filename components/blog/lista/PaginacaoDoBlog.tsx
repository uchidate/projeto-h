import Link from '@/components/i18n/LocalizedLink'
import { formatNumber } from '@/lib/i18n/format'
import type { Locale } from '@/lib/i18n/config'
import type { T } from './comum'

interface Props {
    currentPage: number
    totalPages: number
    total: number
    buildHref: (overrides?: Record<string, string | undefined>) => string
    locale: Locale
    t: T
}

/** Paginação com números: janela de 5 páginas centrada na atual. */
function pageNumbers(currentPage: number, totalPages: number): (number | '…')[] {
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

export function PaginacaoDoBlog({ currentPage, totalPages, total, buildHref, locale, t }: Props) {
    return (
        <nav className="mt-10 flex flex-wrap items-center justify-center gap-1.5" aria-label={t('paginationAria')}>
            {currentPage > 1 && (
                <Link href={buildHref({ page: String(currentPage - 1) })} scroll
                    className="inline-flex min-h-11 min-w-11 items-center justify-center border border-border px-3 text-[12px] font-semibold text-muted transition-all hover:border-foreground hover:text-foreground sm:min-h-9 sm:min-w-9">
                    ←
                </Link>
            )}
            {pageNumbers(currentPage, totalPages).map((p, i) =>
                p === '…'
                    ? <span key={`ellipsis-${i}`} className="px-1 text-[12px] text-muted/40">…</span>
                    : <Link key={p} href={buildHref({ page: String(p) })} scroll
                        aria-current={p === currentPage ? 'page' : undefined} className={`inline-flex min-h-11 min-w-11 items-center justify-center px-3 text-center text-[12px] font-semibold transition-all sm:min-h-9 sm:min-w-9 ${p === currentPage ? 'bg-foreground text-background' : 'border border-border text-muted hover:border-foreground hover:text-foreground'}`}>
                        {p}
                    </Link>
            )}
            {currentPage < totalPages && (
                <Link href={buildHref({ page: String(currentPage + 1) })} scroll
                    className="inline-flex min-h-11 min-w-11 items-center justify-center border border-border px-3 text-[12px] font-semibold text-muted transition-all hover:border-foreground hover:text-foreground sm:min-h-9 sm:min-w-9">
                    →
                </Link>
            )}
            <span className="w-full text-center font-mono text-[10px] text-muted/50 mt-1">
                {t('summary', { total: formatNumber(total, undefined, locale), page: currentPage, pages: totalPages })}
            </span>
        </nav>
    )
}
