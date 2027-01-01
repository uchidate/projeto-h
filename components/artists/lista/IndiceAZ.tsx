import Link from '@/components/i18n/LocalizedLink'
import type { T } from './comum'

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

interface Props {
    visivelNoCelular: boolean
    letter: string | undefined
    letterCounts: Record<string, number>
    hasLetterCounts: boolean
    buildHref: (overrides?: Record<string, string | undefined>) => string
    t: T
}

/** Índice A–Z: só as letras, sem contagem. */
export function IndiceAZ({ visivelNoCelular, letter, letterCounts, hasLetterCounts, buildHref, t }: Props) {
    return (
        <div className={`-mx-4 mt-4 gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:flex lg:justify-between lg:gap-0 lg:px-0 ${visivelNoCelular ? 'flex' : 'hidden'}`} aria-label={t('azAria')}>
            {ALPHA.map(L => {
                const count = letterCounts[L] ?? 0
                const active = letter === L
                // Se o endpoint de contagens falhar, mantém as letras navegáveis.
                const disabled = hasLetterCounts && count === 0
                return (
                    <Link key={L} href={disabled ? '#' : buildHref({ letter: active ? undefined : L, page: '1' })} aria-disabled={disabled}
                        className={`touch-target flex h-11 w-10 shrink-0 items-center justify-center border text-[14px] font-bold transition-colors lg:h-9 lg:w-8 lg:border-transparent lg:text-[15px] ${
                            active ? 'border-accent bg-accent text-[#0d0b0f]' : disabled ? 'border-border/60 text-muted/30 cursor-default' : 'border-border text-foreground hover:border-accent/60'
                        }`}>
                        {L}
                    </Link>
                )
            })}
        </div>
    )
}
