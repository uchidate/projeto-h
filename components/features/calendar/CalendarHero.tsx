'use client'

import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import type { CalendarEvent } from '@/lib/calendario/tipos'
import { useCal, diaMes, countdown, typeLabel, TypeMark } from './comum'
import { EventRow } from './EventRow'

/**
 * A dobra. Se há evento hoje, ele aparece em tamanho de manchete. Se não há,
 * o próximo evento assume o lugar com a contagem regressiva — antes, um dia sem
 * aniversário deixava o topo da página vazio de conteúdo, o que é o oposto do
 * que um calendário precisa fazer.
 */
export function CalendarHero({ today, next }: { today: CalendarEvent[]; next: CalendarEvent | null }) {
    const { t, locale, MONTH_SHORT, MONTH_NAMES } = useCal()
    const isToday = today.length > 0
    const shown = isToday ? today.slice(0, 4) : next ? [next] : []
    const overflow = isToday ? today.length - shown.length : 0
    if (shown.length === 0) return null
    const [lead, ...rest] = shown

    return (
        <section className="border-t border-border pt-6">
            <div className="mb-5 flex items-baseline gap-3">
                <h2 className="font-mono text-[11px] font-black uppercase tracking-[0.16em] text-accent">
                    {isToday ? t('hoje') : t('aSeguir')}
                </h2>
                <p className="font-mono text-[11px] text-muted">
                    {isToday
                        ? t('eventos', { n: today.length })
                        : `${countdown(next!.daysUntil, t).text} · ${diaMes(t, next!.day, MONTH_SHORT[next!.month - 1])}`}
                </p>
            </div>

            {/* Díptico com trilho: o primeiro evento leva o retrato, os demais
                correm ao lado. Uma grade de quatro colunas deixava metade da
                largura vazia nos dias de um ou dois eventos — que é a maioria. */}
            <div className="grid items-start gap-8 sm:grid-cols-[minmax(0,260px)_minmax(0,1fr)] sm:gap-10 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-12">
                <Link href={lead.href} className="group block">
                    <div className="relative aspect-square overflow-hidden bg-surface">
                        {lead.image ? (
                            <Image src={lead.image.src} alt={lead.name} fill priority
                                sizes="(max-width: 1024px) 100vw, 420px"
                                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center bg-surface font-serif text-[80px] text-muted">
                                {lead.name.slice(0, 1)}
                            </div>
                        )}
                    </div>
                </Link>

                <div className="flex flex-col lg:pt-2">
                    <Link href={lead.href} className="group block">
                        <p className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">
                            <TypeMark type={lead.type} /> {typeLabel(lead, t)}
                        </p>
                        <p className="mt-2 font-serif text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.02] tracking-[-0.02em] text-foreground transition-colors group-hover:text-accent">
                            {lead.name}
                        </p>
                        {lead.extra && <p className="mt-2 text-[15px] text-muted">{lead.extra}</p>}
                        <p className="mt-3 font-mono text-[11px] uppercase tracking-widest text-muted">
                            {diaMes(t, lead.day, locale === 'pt' ? MONTH_NAMES[lead.month - 1].toLowerCase() : MONTH_NAMES[lead.month - 1])}
                        </p>
                    </Link>

                    {rest.length > 0 && (
                        <div className="mt-8">
                            {rest.map(ev => <EventRow key={`${ev.type}-${ev.id}`} ev={ev} showCountdown={!isToday} />)}
                        </div>
                    )}

                    {overflow > 0 && (
                        <p className="mt-4 font-mono text-[11px] text-muted">
                            {t('maisHoje', { n: overflow })}
                        </p>
                    )}
                </div>
            </div>
        </section>
    )
}
