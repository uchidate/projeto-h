import type { Ficha } from './modelo'
import { COL } from './comum'

/** Seção da ficha do grupo: Abas. */
export function SecaoAbas({ f }: { f: Ficha }) {
    const { abas, accent, t } = f
    return (
        <>
            {abas.length > 1 && (
                <nav aria-label={t('tabsLabel')} className="border-y border-border bg-background">
                    <ul className={`${COL} flex gap-8 overflow-x-auto`}>
                        {abas.map((a, i) => (
                            <li key={a.href} className="shrink-0">
                                <a href={a.href} data-posicao={i + 1} className="flex h-12 items-center border-b-2 text-[14px] font-semibold sm:h-[52px]"
                                    style={i === 0 ? { borderColor: accent, color: accent } : { borderColor: 'transparent', color: 'var(--muted)' }}>{a.label}</a>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}
        </>
    )
}
