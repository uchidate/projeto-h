'use client'

import { intlLocale } from '@/lib/i18n/format'
import { useMemo } from 'react'
import type { CalendarEvent } from '@/lib/calendario/tipos'
import { useCal } from './comum'
import { EventRow } from './EventRow'

/** Espinha mensal: a data mora num trilho à esquerda e os eventos correm à
 *  direita — o mesmo trilho assimétrico dos perfis de artista. */
export function MonthSection({ monthKey, events }: { monthKey: string; events: CalendarEvent[] }) {
    const { t, locale, MONTH_NAMES } = useCal()
    const [monthNum, yearNum] = monthKey.split('-').map(Number)
    const byDate = useMemo(() => {
        const map = new Map<string, CalendarEvent[]>()
        for (const ev of events) {
            const list = map.get(ev.date) ?? []
            list.push(ev)
            map.set(ev.date, list)
        }
        return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]))
    }, [events])

    return (
        <section id={`mes-${monthKey}`} className="mb-10 scroll-mt-24">
            <div className="mb-1 flex items-baseline gap-3 border-b-2 border-foreground pb-2">
                <h2 className="font-serif text-[1.5rem] font-medium leading-none text-foreground">
                    {MONTH_NAMES[monthNum - 1]}
                </h2>
                <span className="font-mono text-[11px] text-muted">{yearNum}</span>
                <span className="ml-auto font-mono text-[11px] text-muted">
                    {t('eventos', { n: events.length })}
                </span>
            </div>

            {byDate.map(([date, evs]) => {
                const d = new Date(date + 'T12:00:00')
                const dayNum = d.getDate()
                const weekday = d.toLocaleDateString(intlLocale(locale), { weekday: 'short' }).replace('.', '')
                return (
                    <div key={date} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-x-6">
                        <div className="border-t border-border pt-3">
                            <p className="font-mono text-[20px] font-black leading-none text-foreground sm:text-[26px]">
                                {String(dayNum).padStart(2, '0')}
                            </p>
                            <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted">{weekday}</p>
                        </div>
                        <div>
                            {evs.map(ev => <EventRow key={`${ev.type}-${ev.id}`} ev={ev} />)}
                        </div>
                    </div>
                )
            })}
        </section>
    )
}
