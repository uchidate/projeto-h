import Link from '@/components/i18n/LocalizedLink'
import { buildComidasPath, type ComidasParams, type T } from './comum'

interface Props {
    sp: ComidasParams
    page: number
    totalPages: number
    t: T
}

export function PaginacaoDeComidas({ sp, page, totalPages, t }: Props) {
    return (
        <div className="flex items-center gap-3 mt-10 pt-6 border-t border-border">
            {page > 1 && (
                <Link href={buildComidasPath({ ...sp, page: String(page - 1) })}
                    className="font-mono text-[12px] font-semibold text-muted hover:text-foreground transition-colors">
                    {t('prev')}
                </Link>
            )}
            <span className="font-mono text-[11px] text-muted ml-auto">
                {t('pageOf', { page, total: totalPages })}
            </span>
            {page < totalPages && (
                <Link href={buildComidasPath({ ...sp, page: String(page + 1) })}
                    className="font-mono text-[12px] font-semibold text-accent hover:underline">
                    {t('next')}
                </Link>
            )}
        </div>
    )
}

