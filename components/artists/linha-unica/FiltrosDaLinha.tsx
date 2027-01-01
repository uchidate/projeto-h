import { useTranslations } from 'next-intl'
import type { Faixa } from '@/lib/artists/linhaUnica'
import { COR, PILULA } from './comum'

type T = ReturnType<typeof useTranslations<'client.linha'>>

interface Props {
    t: T
    faixas: Faixa[]
    temPremios: boolean
    ocultas: (Faixa | 'premios')[]
    antigas: boolean
    nome: (f: Faixa) => string
    alternar: (f: Faixa | 'premios') => void
    inverter: () => void
}

/** As pílulas que escondem faixas e a que inverte a ordem dos anos. */
export function FiltrosDaLinha({ t, faixas, temPremios, ocultas, antigas, nome, alternar, inverter }: Props) {
    return (
    <div className="-mx-1 mt-6 flex items-center gap-2 overflow-x-auto px-1 pb-1">
        {[...faixas, ...(temPremios ? ['premios' as const] : [])].map(f => (
            <button key={f} type="button" aria-pressed={!ocultas.includes(f)} onClick={() => alternar(f)}
                className={`${PILULA} ${ocultas.includes(f) ? 'border-border text-muted line-through opacity-60' : 'border-border-strong'}`}>
                {f === 'premios' ? '🏆' : <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: COR[f] }} />}
                {f === 'premios' ? t('premios') : nome(f)}
            </button>
        ))}
        <button type="button" onClick={inverter} className={`${PILULA} border-border text-muted sm:ml-auto`}>{t(antigas ? 'antigas' : 'recentes')} ↕</button>
    </div>
    )
}
