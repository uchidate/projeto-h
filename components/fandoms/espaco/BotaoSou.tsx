'use client'

import { useTranslations } from 'next-intl'

/** Selo "aniversário perto" nos cartões da grade — só quando há uma estreia comemorada nos próximos 14 dias. */
export function SeloData({ dias }: { dias: number | null }) {
    const t = useTranslations('client.fandoms')
    if (dias == null) return null
    const texto = dias === 0 ? t('dateToday') : dias === 1 ? t('dateTomorrow') : t('dateInDays', { days: dias })
    return <span className="mt-1 block text-[11px] font-black">{texto}</span>
}

export function BotaoSou({ grupoId, marcada, onAlternar, cor }: { grupoId: number | null; marcada: boolean; onAlternar: (grupoId: number) => void; cor: string }) {
    const t = useTranslations('client.fandoms')
    if (grupoId == null) return null
    return (
        <button type="button" aria-pressed={marcada} onClick={e => { e.preventDefault(); e.stopPropagation(); onAlternar(grupoId) }}
            className="touch-target px-2.5 py-1.5 text-[11px] font-black"
            style={{ background: marcada ? '#15102b' : 'rgba(255,255,255,0.75)', color: marcada ? '#fff' : '#15102b' }}
            title={marcada ? t('removeTitle') : t('imOn')}>
            {marcada ? t('imOnDone') : t('imOnShort')}
            <span className="sr-only"> {cor}</span>
        </button>
    )
}
