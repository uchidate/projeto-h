import type { getTranslations } from 'next-intl/server'
import Link from '@/components/i18n/LocalizedLink'
import { formatDate } from '@/lib/i18n/format'
import type { Locale } from '@/lib/i18n/config'
import type { proximasFestas } from '@/lib/cultura/festas'
import { COR_FESTA } from './comum'

type T = Awaited<ReturnType<typeof getTranslations<'entity.cultura101'>>>

const formatoData = (data: number, locale: Locale) => formatDate(data, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }, locale)

/** Cartões das próximas festas coreanas. */
export function FestasProximas({ t, festas, locale }: { t: T; festas: ReturnType<typeof proximasFestas>; locale: Locale }) {
    return (
        <ul className="-mx-4 grid auto-cols-[78%] grid-flow-col gap-3 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
            {festas.map(f => {
                const corpo = (
                    <>
                        <span className="flex items-baseline justify-between gap-2">
                            <span className="font-serif text-[22px] font-medium leading-none text-foreground">{f.nome}</span>
                            <span className="text-[15px] leading-none text-muted" lang="ko">{f.hangul}</span>
                        </span>
                        <span className="mt-3 block font-mono text-[11px] font-black uppercase tracking-[0.14em]" style={{ color: COR_FESTA }}>
                            {f.dias === 0 ? t('today') : f.dias === 1 ? t('tomorrow') : t('inDays', { days: f.dias })}
                        </span>
                        <span className="mt-1 block text-[13px] text-foreground/70">{formatoData(Date.parse(f.data), locale)} · {t(`festivals.${f.nota}`)}</span>
                    </>
                )
                const cls = 'block h-full border border-border border-t-4 bg-background p-4'
                return (
                    <li key={f.nome}>
                        {f.guia
                            ? <Link href={f.guia} className={`${cls} transition-colors hover:bg-surface`} style={{ borderTopColor: COR_FESTA }}>{corpo}</Link>
                            : <div className={cls} style={{ borderTopColor: COR_FESTA }}>{corpo}</div>}
                    </li>
                )
            })}
        </ul>
    )
}
