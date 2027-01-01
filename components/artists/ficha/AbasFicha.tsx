import type { Ficha } from './modelo'
import { COL } from './comum'

/** Barra de abas: o que a ficha tem e quanto, na mesma ordem das seções. */
export function AbasFicha({ f }: { f: Ficha }) {
    const { abas, accent, t } = f
    return (
            <nav aria-label={t('tabsLabel')} className="border-y border-border bg-background">
                <ul className={`${COL} flex gap-8 overflow-x-auto`}>
                    {abas.map((a, i) => (
                        <li key={a.href} className="shrink-0">
                            <a href={a.href} data-posicao={i + 1} className="flex h-14 items-center border-b-2 text-[14px] font-semibold"
                                style={i === 0 ? { borderColor: accent, color: 'var(--foreground)' } : { borderColor: 'transparent', color: 'var(--muted)' }}>{a.label}{a.quantos ? <span className="ml-2 rounded-full bg-surface px-1.5 py-0.5 text-[11px] font-black tabular-nums text-muted">{a.quantos}</span> : null}</a>
                        </li>
                    ))}
                </ul>
            </nav>
    )
}
