'use client'

import type { CalendarEvent } from '@/lib/calendario/tipos'
import { useCal } from './comum'

/** Aniversário e debut eram dois rosas quase idênticos — no tamanho de 4px os
 *  pontos ficavam indistinguíveis, e a legenda prometia uma diferença que o olho
 *  não achava. Agora a diferença é de forma: sólido contra anel. */
export function MiniCalendar({ year, month, events, todayStr }: {
    year: number; month: number; events: CalendarEvent[]; todayStr: string
}) {
    const { MONTH_SHORT, WEEKDAYS_SHORT } = useCal()
    const firstDow = new Date(year, month - 1, 1).getDay()
    const daysInMonth = new Date(year, month, 0).getDate()
    const birthdayDays = new Set(events.filter(e => e.type === 'birthday' && e.month === month && e.year === year).map(e => e.day))
    const debutDays = new Set(events.filter(e => e.type === 'debut' && e.month === month && e.year === year).map(e => e.day))
    const todayDate = new Date(todayStr)
    const todayDay = todayDate.getDate()
    const isCurrentMonth = todayDate.getFullYear() === year && todayDate.getMonth() + 1 === month

    return (
        <div>
            <p className="mb-2 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">
                {MONTH_SHORT[month - 1]} {year}
            </p>
            <div className="mb-1 grid grid-cols-7">
                {WEEKDAYS_SHORT.map((d, i) => (
                    <div key={i} className="py-0.5 text-center font-mono text-[10px] text-muted/60">{d}</div>
                ))}
            </div>
            <div className="grid grid-cols-7">
                {Array.from({ length: firstDow }).map((_, i) => <div key={`e${i}`} />)}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1
                    const isToday = isCurrentMonth && day === todayDay
                    return (
                        <div key={day} className="relative flex flex-col items-center pb-1">
                            <span className={`w-5 text-center font-mono text-[10px] leading-5 ${
                                isToday ? 'bg-accent-a11y font-bold text-white' : 'text-foreground/70'
                            }`}>{day}</span>
                            <div className="flex h-1.5 items-center gap-0.5">
                                {birthdayDays.has(day) && <div className="h-1 w-1 rounded-full bg-accent" />}
                                {debutDays.has(day) && <div className="h-1 w-1 rounded-full border border-foreground/70" />}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
