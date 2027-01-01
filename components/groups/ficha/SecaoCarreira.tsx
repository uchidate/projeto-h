import type { Ficha } from './modelo'
import { KICKER, SERIF, H2, COL } from './comum'

/** Seção da ficha do grupo: Carreira. */
export function SecaoCarreira({ f }: { f: Ficha }) {
    const { accent, capitulos, citacao, metricas, nodes, t, temCarreira } = f
    return (
        <>
            {temCarreira && (
                <section id="carreira" className="scroll-mt-28 border-t border-border py-10 sm:py-12">
                    <div className={COL}>
                        <h2 className={H2}>{t('career')}</h2>
                        {capitulos.length > 0 && (
                            <ol className="mt-8 grid gap-[18px] sm:grid-cols-3 lg:grid-cols-6 lg:gap-0">
                                {capitulos.slice(0, 6).map((c, i) => (
                                    <li key={`${i}-${c.period}`} className="relative pl-7 sm:pl-0 sm:pr-4">
                                        <span aria-hidden className="absolute left-0 top-1 h-3.5 w-3.5 rounded-full border-2 bg-background sm:hidden" style={{ borderColor: accent }} />
                                        <span className={`${KICKER} block`} style={{ color: accent }}>{c.period}</span>
                                        <span aria-hidden className="my-3 hidden h-0.5 bg-border sm:block" />
                                        <span className="mt-1 block text-[17px] font-bold leading-snug sm:mt-0">{c.title}</span>
                                        <span className="mt-2 block text-[12px] leading-snug text-muted">{i < Math.min(capitulos.length, 6) - 1 ? t('after', { title: capitulos[i + 1].title }) : t('latest')}</span>
                                    </li>
                                ))}
                            </ol>
                        )}
                        {metricas.length >= 3 && (
                            <dl className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 border-t border-border pt-6 lg:grid-cols-4 lg:gap-6">
                                {metricas.slice(0, 4).map(m => (
                                    <div key={m.label} className="flex flex-col">
                                        <dd className={`order-1 ${SERIF} text-[40px] font-bold leading-none sm:text-[54px]`} style={{ color: accent }}>{m.value}</dd>
                                        <dt className="order-2 mt-2 text-[13px] leading-snug text-foreground-subtle sm:text-[14px]">{m.label}</dt>
                                    </div>
                                ))}
                            </dl>
                        )}
                        {citacao && (
                            <figure className="mt-8 border border-border bg-surface px-[18px] py-[18px] sm:px-7 sm:py-[22px]">
                                <blockquote className={`${SERIF} text-[20px] leading-snug sm:text-[26px]`}>“{citacao.quote_text}”</blockquote>
                                <figcaption className={`${KICKER} mt-3 text-[10px]`} style={{ color: accent }}>{citacao.quote_author}{citacao.quote_context ? ` · ${citacao.quote_context}` : ''}</figcaption>
                            </figure>
                        )}
                        <details className="mt-6">
                            <summary className="touch-target flex h-12 cursor-pointer list-none items-center justify-center border px-6 text-[15px] font-bold sm:inline-flex" style={{ borderColor: accent, color: accent }}>{t('fullCareer')} ▾</summary>
                            <div className="mt-6 space-y-10">{nodes.analise}{nodes.trajetoria}{nodes.recordes}</div>
                        </details>
                    </div>
                </section>
            )}
        </>
    )
}
