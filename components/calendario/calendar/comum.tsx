'use client'

import { useLocale, useTranslations } from 'next-intl'
import type { Locale } from '@/lib/i18n/config'
import { Cake, Star } from 'lucide-react'
import type { CalendarEvent } from '@/lib/calendario/tipos'

/** Textos do calendário no idioma da página; meses e dias vêm das mensagens (o curto do português não é o do `Intl`). */
export function useCal() {
    const t = useTranslations('client.calendar')
    const locale = useLocale() as Locale
    return { t, locale, MONTH_NAMES: t.raw('meses') as string[], MONTH_SHORT: t.raw('mesesCurtos') as string[], WEEKDAYS_SHORT: t.raw('diasSemana') as string[] }
}
export type CalT = ReturnType<typeof useCal>['t']

/** "5 de nov" em português, "Nov 5" em inglês. */
export function diaMes(t: CalT, dia: number, mes: string) { return t('diaMes', { dia, mes }) }


// ─── helpers ────────────────────────────────────────────────────────────────

/** Contagem regressiva em texto. O accent fica reservado ao que é urgente —
 *  hoje e amanhã. Depois disso a distância é informação neutra. */
export function countdown(n: number, t: CalT): { text: string; urgent: boolean } {
    if (n === 0) return { text: t('hoje'), urgent: true }
    if (n === 1) return { text: t('amanha'), urgent: true }
    return { text: t('emDias', { n }), urgent: false }
}

export function typeLabel(ev: CalendarEvent, t: CalT) {
    return ev.type === 'birthday' ? t('aniversario') : t('debut')
}

export function TypeMark({ type, size = 10 }: { type: CalendarEvent['type']; size?: number }) {
    return type === 'birthday'
        ? <Cake size={size} className="shrink-0" aria-hidden="true" />
        : <Star size={size} className="shrink-0" aria-hidden="true" />
}
