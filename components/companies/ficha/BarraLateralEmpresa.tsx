import { formatDate } from '@/lib/i18n/format'
import type { Locale } from '@/lib/i18n/config'
import type { AcfEmpresa, Ui } from './comum'

interface Props {
    acf: AcfEmpresa
    modified: string | undefined
    locale: Locale
    ui: Ui
}

export function BarraLateralEmpresa({ acf, modified, locale, ui }: Props) {
    return (
        <aside className="space-y-5">

            {/* Dados da empresa */}
            {(acf.founder || acf.ceo || acf.chaebol_group) && (
                <div className="rounded-xl border border-border bg-surface/40 p-5">
                    <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-3">{ui('fact')}</h3>
                    <dl className="space-y-2">
                        {acf.founder && (
                            <div className="flex justify-between gap-2">
                                <dt className="font-mono text-[11px] text-muted">{ui('founder')}</dt>
                                <dd className="text-[12px] text-foreground/80 text-right">{acf.founder}</dd>
                            </div>
                        )}
                        {acf.ceo && (
                            <div className="flex justify-between gap-2">
                                <dt className="font-mono text-[11px] text-muted">{ui('ceo')}</dt>
                                <dd className="text-[12px] text-foreground/80 text-right">{acf.ceo}</dd>
                            </div>
                        )}
                        {acf.chaebol_group && (
                            <div className="flex justify-between gap-2">
                                <dt className="font-mono text-[11px] text-muted">{ui('group')}</dt>
                                <dd className="text-[12px] text-foreground/80 text-right">{acf.chaebol_group}</dd>
                            </div>
                        )}
                        {acf.status && acf.status !== 'active' && (
                            <div className="flex justify-between gap-2">
                                <dt className="font-mono text-[11px] text-muted">{ui('status')}</dt>
                                <dd className="text-[12px] text-foreground/80 text-right capitalize">{acf.status}</dd>
                            </div>
                        )}
                    </dl>
                </div>
            )}

            {/* Curiosidades */}
            {acf.curiosidades && acf.curiosidades.length > 0 && (
                <div className="rounded-xl border border-surface-editorial bg-surface-editorial/30 p-5">
                    <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-accent mb-3">{ui('trivia')}</h3>
                    <ul className="space-y-2">
                        {acf.curiosidades.map((c, i) => (
                            <li key={i} className="text-[13px] text-foreground/80 leading-relaxed">💡 {c}</li>
                        ))}
                    </ul>
                </div>
            )}

            {modified && (
                <p className="font-mono text-[10px] text-muted/70">{ui('updatedOn', { date: formatDate(modified, undefined, locale) })}</p>
            )}
        </aside>
    )
}
