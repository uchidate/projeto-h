'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { Search, X, Calendar } from 'lucide-react'
import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import type { CalendarEvent } from '@/lib/calendario/tipos'
import { useCal } from './calendar/comum'
import { CalendarHero } from './calendar/CalendarHero'
import { EventRow } from './calendar/EventRow'
import { MiniCalendar } from './calendar/MiniCalendar'
import { MonthSection } from './calendar/MonthSection'

/* Hallmark · pre-emit critique: P4 H5 E4 S5 R5 V4
 * genre: editorial · macrostructure: Countdown Spine (agenda temporal)
 * hero: evento de hoje em tamanho real; sem evento hoje, o próximo com contagem
 * regressiva — a dobra nunca é só cabeçalho e números.
 *
 * O que esta página era antes: um dashboard. Fileira de quatro números, barra de
 * filtro, listas dentro de caixas, widgets na lateral. Trocando os rótulos,
 * viraria um CRM — nada nela dizia "calendário de k-pop". Pior, a dobra inteira
 * era título + estatísticas + um anúncio de 250px: nenhum evento aparecia sem
 * rolar, num produto cujo gancho é justamente "quem comemora hoje".
 *
 * O que ficou: proximidade é a informação, então proximidade manda no tamanho.
 * Hoje ocupa a dobra com o rosto grande. Os sete dias seguintes vêm numa lista
 * densa com a contagem em evidência. O resto desce para uma espinha mensal com
 * a data num trilho à esquerda — mesmo vocabulário dos perfis de artista.
 */

type FilterType = 'all' | 'birthday' | 'debut'

interface Props {
    events: CalendarEvent[]
    todayStr: string
}

export function CalendarPage({ events, todayStr }: Props) {
    const { t, MONTH_NAMES } = useCal()
    const [filter, setFilter] = useState<FilterType>('all')
    const [search, setSearch] = useState('')
    const [activeMonth, setActiveMonth] = useState<string | null>(null)
    const monthNavRef = useRef<HTMLDivElement>(null)

    const today = new Date(todayStr)
    const todayMonth = today.getMonth() + 1
    const todayYear = today.getFullYear()
    const nextMonthNum = todayMonth === 12 ? 1 : todayMonth + 1
    const nextMonthYear = todayMonth === 12 ? todayYear + 1 : todayYear

    const filtered = useMemo(() => {
        let list = events
        if (filter !== 'all') list = list.filter(e => e.type === filter)
        if (search.trim()) {
            const q = search.trim().toLowerCase()
            list = list.filter(e => e.name.toLowerCase().includes(q))
        }
        return list
    }, [events, filter, search])

    const todayEvents = filtered.filter(e => e.daysUntil === 0)
    // Sem evento hoje o hero mostra o próximo — a dobra nunca fica sem conteúdo.
    const nextEvent = todayEvents.length === 0
        ? [...filtered].sort((a, b) => a.daysUntil - b.daysUntil)[0] ?? null
        : null
    // ...e some das listas abaixo, senão o mesmo evento aparece duas vezes na
    // mesma tela: uma no hero e outra na lista, a poucos pixels de distância.
    const heroId = nextEvent ? `${nextEvent.type}-${nextEvent.id}` : null
    const notInHero = (e: CalendarEvent) => `${e.type}-${e.id}` !== heroId
    const weekEvents = filtered.filter(e => e.daysUntil >= 1 && e.daysUntil <= 7).filter(notInHero)
    const restEvents = filtered.filter(e => e.daysUntil > 7).filter(notInHero)
    // O hero já mostra até 4 de hoje; os demais não podem sumir da página.
    const todayOverflow = todayEvents.slice(4)

    const byMonth = useMemo(() => {
        const map = new Map<string, CalendarEvent[]>()
        for (const ev of restEvents) {
            const key = `${ev.month}-${ev.year}`
            const list = map.get(key) ?? []
            list.push(ev)
            map.set(key, list)
        }
        return Array.from(map.entries()).sort((a, b) => {
            const [am, ay] = a[0].split('-').map(Number)
            const [bm, by] = b[0].split('-').map(Number)
            return ay !== by ? ay - by : am - bm
        })
    }, [restEvents])

    useEffect(() => {
        if (!activeMonth || !monthNavRef.current) return
        const btn = monthNavRef.current.querySelector(`[data-month="${activeMonth}"]`) as HTMLElement | null
        btn?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }, [activeMonth])

    /* As estatísticas saíam de `events`, não de `filtered`: filtrar por
       Aniversários deixava "40 Debuts" na tela, contradizendo a lista logo
       abaixo. E "Esta semana" contava `daysUntil <= 7`, incluindo hoje, enquanto
       a seção de mesmo nome contava 1..7 — o cartão dizia 11 e a seção 9, na
       mesma tela. Agora ambos derivam do mesmo recorte e usam o mesmo rótulo. */
    const stats = useMemo(() => [
        { label: t('hoje'), value: filtered.filter(e => e.daysUntil === 0).length, accent: true },
        { label: t('proximos7'), value: filtered.filter(e => e.daysUntil >= 1 && e.daysUntil <= 7).length, accent: false },
        { label: t('aniversarios'), value: filtered.filter(e => e.type === 'birthday').length, accent: false },
        { label: t('debuts'), value: filtered.filter(e => e.type === 'debut').length, accent: false },
    ], [filtered, t])

    const handleMonthClick = (key: string) => {
        setActiveMonth(key === activeMonth ? null : key)
        document.getElementById(`mes-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    const filteredByMonth = activeMonth ? byMonth.filter(([k]) => k === activeMonth) : byMonth

    return (
        <div className="page-wrap py-8">

            {/* Cabeçalho */}
            <header className="mb-6">
                <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                    {t('cabecalho')}
                </p>
                <h1 className="font-serif text-[clamp(2rem,1.35rem+3vw,3.25rem)] font-medium leading-[1.02] tracking-[-0.03em]">
                    {t('titulo')}
                </h1>
            </header>

            {/* Hero antes de qualquer anúncio: a dobra pertence ao conteúdo. */}
            <div className="mb-8">
                <CalendarHero today={todayEvents} next={nextEvent} />
            </div>

            {/* Filtros + busca */}
            <div className="mb-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-5">
                    {([
                        { value: 'all', label: t('todos') },
                        { value: 'birthday', label: t('aniversarios') },
                        { value: 'debut', label: t('debuts') },
                    ] as { value: FilterType; label: string }[]).map(f => (
                        <button key={f.value} type="button" aria-pressed={filter === f.value}
                            onClick={() => setFilter(f.value)}
                            className={`relative whitespace-nowrap pb-1 text-[13px] font-black transition-colors ${
                                filter === f.value
                                    ? 'text-foreground'
                                    : 'text-muted hover:text-foreground'
                            }`}>
                            {f.label}
                            {filter === f.value && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-accent" />}
                        </button>
                    ))}
                </div>
                <div className="relative sm:ml-auto sm:w-64">
                    <Search size={14} className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-muted" />
                    <input type="search" placeholder={t('buscar')} aria-label={t('buscarAria')}
                        value={search} onChange={e => setSearch(e.target.value)}
                        className="h-9 w-full border-b border-border bg-transparent pl-6 pr-7 text-[13px] placeholder:text-muted focus:border-accent focus:outline-hidden" />
                    {search && (
                        <button type="button" title={t('limpar')} aria-label={t('limpar')} onClick={() => setSearch('')}
                            className="absolute right-0 top-1/2 -translate-y-1/2 text-muted hover:text-foreground">
                            <X size={14} />
                        </button>
                    )}
                </div>
            </div>

            {/* Estatísticas — derivadas do mesmo recorte que as listas */}
            <div className="mb-8 grid grid-cols-2 gap-x-6 sm:grid-cols-4">
                {stats.map(s => (
                    <div key={s.label} className={`border-t pt-3 ${s.accent ? 'border-accent' : 'border-border'}`}>
                        <p className={`font-mono text-[28px] font-black leading-none ${s.accent ? 'text-accent' : 'text-foreground'}`}>
                            {s.value}
                        </p>
                        <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{s.label}</p>
                    </div>
                ))}
            </div>

            <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">

                {/* ── Principal ── */}
                <div className="min-w-0">
                    {filtered.length === 0 ? (
                        <div className="border-t border-border py-16 text-center">
                            <Calendar size={28} className="mx-auto mb-3 text-muted opacity-40" />
                            <p className="text-[14px] text-muted">{t('nenhum')}</p>
                        </div>
                    ) : (
                        <>
                            {todayOverflow.length > 0 && (
                                <section className="mb-10">
                                    <h2 className="mb-1 border-b-2 border-foreground pb-2 font-serif text-[1.5rem] font-medium leading-none">
                                        {t('tambemHoje')}
                                    </h2>
                                    {todayOverflow.map(ev => <EventRow key={`${ev.type}-${ev.id}`} ev={ev} showCountdown={false} />)}
                                </section>
                            )}

                            {weekEvents.length > 0 && (
                                <section className="mb-10">
                                    <div className="mb-1 flex items-baseline gap-3 border-b-2 border-foreground pb-2">
                                        <h2 className="font-serif text-[1.5rem] font-medium leading-none">{t('proximos7')}</h2>
                                        <span className="ml-auto font-mono text-[11px] text-muted">
                                            {t('eventos', { n: weekEvents.length })}
                                        </span>
                                    </div>
                                    {weekEvents.map(ev => <EventRow key={`${ev.type}-${ev.id}`} ev={ev} showDate />)}
                                </section>
                            )}

                            {ADSENSE.slots.inline && (
                                <div className="mb-10">
                                    <AdSlotInline slot={ADSENSE.slots.inline} layout="feed" analyticsPlacement="calendar_feed" />
                                </div>
                            )}

                            {filteredByMonth.map(([key, evs]) => (
                                <MonthSection key={key} monthKey={key} events={evs} />
                            ))}
                        </>
                    )}
                </div>

                {/* ── Lateral ── */}
                <aside className="hidden lg:block lg:sticky lg:top-[calc(var(--site-header-h,52px)+var(--reading-bar-h,42px)+16px)]">
                    {/* Navegação de mês: era um carrossel horizontal enterrado no
                        meio da lista, onde ninguém encontrava. Na lateral fixa ele
                        vira o que sempre foi — o índice da página. */}
                    {byMonth.length > 1 && (
                        <nav ref={monthNavRef} className="mb-8">
                            <p className="mb-3 border-t border-border pt-3 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">
                                {t('irPara')}
                            </p>
                            <ul>
                                {byMonth.map(([key, evs]) => {
                                    const [m, y] = key.split('-').map(Number)
                                    const active = activeMonth === key
                                    return (
                                        <li key={key}>
                                            <button type="button" data-month={key} aria-pressed={active}
                                                onClick={() => handleMonthClick(key)}
                                                className={`flex w-full items-baseline justify-between border-b border-border py-2 text-left transition-colors ${
                                                    active ? 'text-accent' : 'text-foreground/80 hover:text-foreground'
                                                }`}>
                                                <span className="text-[13px] font-bold">{MONTH_NAMES[m - 1]}</span>
                                                <span className="font-mono text-[11px] text-muted">{evs.length}</span>
                                                <span className="sr-only">{y}</span>
                                            </button>
                                        </li>
                                    )
                                })}
                            </ul>
                            {activeMonth && (
                                <button type="button" onClick={() => setActiveMonth(null)}
                                    className="mt-3 font-mono text-[11px] uppercase tracking-widest text-muted hover:text-foreground">
                                    {t('verTodosMeses')}
                                </button>
                            )}
                        </nav>
                    )}

                    {/* Dois meses, não três: o terceiro ocupava a lateral inteira
                        com dias de 9px que ninguém lê nem clica. */}
                    <div className="border-t border-border pt-3">
                        <p className="mb-4 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">
                            {t('visaoMes')}
                        </p>
                        <div className="space-y-5">
                            <MiniCalendar year={todayYear} month={todayMonth} events={events} todayStr={todayStr} />
                            <MiniCalendar year={nextMonthYear} month={nextMonthNum} events={events} todayStr={todayStr} />
                        </div>
                        <div className="mt-4 flex items-center gap-4 border-t border-border pt-3">
                            <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> {t('aniversario')}
                            </span>
                            <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full border border-foreground/70" /> {t('debut')}
                            </span>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    )
}
