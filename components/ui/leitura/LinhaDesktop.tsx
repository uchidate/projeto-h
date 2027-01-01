import type { ReactNode } from 'react'
import Link from '@/components/i18n/LocalizedLink'
import { ChevronLeft } from 'lucide-react'
import { CompartilharBotao } from '@/components/ui/CompartilharBotao'

interface Props {
    fixa: boolean
    backHref: string
    aoVoltar: React.MouseEventHandler<HTMLAnchorElement>
    rotuloDoVoltar: string
    tagLabel: string | undefined
    tagHref: string | undefined
    tagColor: string | undefined
    title: string
    pageUrl: string
    actions: ReactNode
}

/** Desktop · linha 1: voltar, etiqueta, título e compartilhar. */
export function LinhaDesktop({ fixa, backHref, aoVoltar, rotuloDoVoltar, tagLabel, tagHref, tagColor, title, pageUrl, actions }: Props) {
    return (
        <div className={`page-wrap hidden touch-target w-full min-w-0 items-center gap-3 ${fixa ? '' : 'lg:flex'}`}>
            <Link
                href={backHref}
                onClick={aoVoltar}
                className="touch-target flex shrink-0 items-center gap-1 font-mono text-[11px] font-bold text-muted transition-colors hover:text-foreground"
            >
                <ChevronLeft size={13} />
                <span className="hidden max-w-[16rem] truncate sm:inline">{rotuloDoVoltar}</span>
            </Link>

            {tagLabel && (
                <>
                    <span className="text-border/50 text-[11px] shrink-0 hidden sm:inline">|</span>
                    {tagHref ? (
                        <Link href={tagHref}
                            className="hidden shrink-0 font-mono text-[10px] font-black uppercase tracking-widest transition-opacity hover:opacity-80 sm:inline"
                            style={{ color: tagColor ?? 'inherit' }}>
                            {tagLabel}
                        </Link>
                    ) : (
                        <span
                            className="hidden shrink-0 font-mono text-[10px] font-black uppercase tracking-widest sm:inline"
                            style={{ color: tagColor ?? 'inherit' }}>
                            {tagLabel}
                        </span>
                    )}
                </>
            )}

            <span className="text-border/50 text-[11px] shrink-0 hidden sm:inline">|</span>

            <span className="min-w-0 flex-1 truncate text-[12px] font-bold tracking-[-0.01em] text-foreground/80">
                {title}
            </span>

            <div className="flex shrink-0 items-center gap-1">
                {actions}
                <div className="origin-right">
                    <CompartilharBotao url={pageUrl} title={title} size="sm" menuAlign="end" />
                </div>
            </div>
        </div>
    )
}
