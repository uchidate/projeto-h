'use client'

import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import type { CalendarEvent } from '@/lib/calendario/tipos'
import { useCal, diaMes, countdown, typeLabel, TypeMark } from './comum'

/** Linha de evento sobre fio. As caixas saíram: cada linha tinha moldura, dentro
 *  de uma lista com moldura, com o avatar em mais uma moldura — três retângulos
 *  aninhados para um dado de uma linha. */
export function EventRow({ ev, showDate = false, showCountdown = true }: { ev: CalendarEvent; showDate?: boolean; showCountdown?: boolean }) {
    const { t, MONTH_SHORT } = useCal()
    const c = countdown(ev.daysUntil, t)
    return (
        <Link href={ev.href}
            className="group flex items-center gap-4 border-t border-border py-3 transition-colors hover:bg-surface/40">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden bg-surface">
                {ev.image ? (
                    <Image src={ev.image.src} alt={ev.name} fill sizes="48px" className="object-cover object-top" />
                ) : (
                    <div className="flex h-full w-full items-center justify-center font-serif text-[18px] text-muted">
                        {ev.name.slice(0, 1)}
                    </div>
                )}
            </div>
            <div className="min-w-0 flex-1">
                {showDate && (
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
                        {diaMes(t, ev.day, MONTH_SHORT[ev.month - 1])}
                    </p>
                )}
                <p className="truncate text-[15px] font-bold leading-tight text-foreground transition-colors group-hover:text-accent">
                    {ev.name}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-muted">
                    <TypeMark type={ev.type} size={9} />
                    {ev.extra ?? typeLabel(ev, t)}
                </p>
            </div>
            {/* Dentro do bloco "Hoje" a contagem regressiva de cada linha diria
                "Hoje" de novo — o contexto já deu essa informação. */}
            {showCountdown && (
                <span className={`shrink-0 whitespace-nowrap font-mono text-[11px] font-black uppercase tracking-[0.08em] ${
                    c.urgent ? 'text-accent' : 'text-muted'
                }`}>
                    {c.text}
                </span>
            )}
        </Link>
    )
}
