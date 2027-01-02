'use client'

import { SlidersHorizontal } from 'lucide-react'
import { type T } from './comum'

interface Props {
    opcoes: { value: string; label: string }[]
    ordem: string
    onOrdem: (valor: string) => void
    afiliacao: string
    onAfiliacao: (valor: string) => void
    onFiltrar: () => void
    t: T
}

const aba = (ativo: boolean) =>
    `flex h-9 shrink-0 items-center px-3.5 text-sz-14 font-semibold transition-colors ${ativo ? 'bg-foreground text-background' : 'text-foreground-subtle hover:text-foreground'}`
const seletor = 'h-11 min-w-0 flex-1 border border-border-strong bg-background px-3 py-0 text-sz-14 leading-none text-foreground-subtle lg:h-9 lg:w-[176px] lg:flex-none'

/** Ordenação (abas), botão "Filtrar" do celular e seletor de vínculo. */
export function BarraDeOrdenacao({ opcoes, ordem, onOrdem, afiliacao, onAfiliacao, onFiltrar, t }: Props) {
    return (
            <div className="mt-6 flex flex-col gap-3 border-y border-border/70 py-3 max-lg:contents lg:h-14 lg:flex-row lg:items-center lg:justify-between lg:py-0">
            <div data-bloco="lista-ordenacao" className="max-lg:sticky max-lg:z-30 max-lg:-mx-4 max-lg:mt-6 max-lg:flex max-lg:items-center max-lg:gap-2 max-lg:border-y max-lg:border-border/70 max-lg:bg-background max-lg:px-4 max-lg:py-2 max-lg:transition-[top] max-lg:duration-200 motion-reduce:transition-none lg:contents" style={{ top: 'calc(var(--site-header-h, 0px) + var(--site-header-offset, 0px))' }}>
            <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto lg:flex-none" role="group" aria-label={t('sortAria')}>
                {opcoes.map(o => (
                    <button key={o.value} type="button" onClick={() => onOrdem(o.value)} aria-pressed={ordem === o.value} className={aba(ordem === o.value)}>{o.label}</button>
                ))}
            </div>
                <button type="button" onClick={onFiltrar}
                    className="touch-target flex h-9 shrink-0 items-center gap-1.5 border border-border-strong px-3 text-sz-13 font-semibold text-foreground lg:hidden">
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />{t('filter')}
                </button>
            </div>
            {/* A atuação já se escolhe nos atalhos do topo; aqui fica só o que eles não cobrem. */}
            <div className="flex gap-2 max-lg:mt-3">
                <select value={afiliacao} onChange={e => onAfiliacao(e.target.value)} aria-label={t('affAria')} className={seletor}>
                    <option value="">{t('affAll')}</option>
                    <option value="group">{t('inGroup')}</option>
                    <option value="solo">{t('solo')}</option>
                </select>
            </div>
        </div>
    )
}
