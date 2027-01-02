'use client'

import type { RefObject } from 'react'
import { Search, X } from 'lucide-react'
import { BuscaRecolhivel } from '@/components/ui/BuscaRecolhivel'
import { chipListagem } from '@/lib/ui/listagem'
import { SERIF, type T } from './comum'

interface Props {
    total: string
    searchVal: string
    onBusca: (valor: string) => void
    campoBusca: RefObject<HTMLInputElement | null>
    hasActive: boolean
    onLimpar: () => void
    roleVal: string
    onPapel: (valor: string) => void
    papeis: { value: string; label: string }[]
    t: T
}

/** Topo da lista: título com o total, busca e atalhos por atuação numa faixa só. */
export function TopoDaLista({ total, searchVal, onBusca, campoBusca, hasActive, onLimpar, roleVal, onPapel, papeis, t }: Props) {
    return (
            <section className="page-wrap pb-2 pt-3 sm:pt-7" data-bloco="lista-topo">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:flex-nowrap lg:gap-7">
                <h1 className={`${SERIF} whitespace-nowrap max-sm:sr-only text-sz-26 font-bold leading-none sm:text-[44px]`}>
                    {t('heading')}<span className="sr-only">{t('headingSr')}</span><span className="text-accent">.</span>
                    <span className="ml-3.5 font-sans text-sz-13 font-semibold text-muted max-sm:hidden sm:text-sz-14">{total}</span>
                </h1>
                <BuscaRecolhivel rotulo={t('searchAria')} aberta={Boolean(searchVal)} className="min-w-0 flex-1 lg:contents">
                    <div className="flex h-11 min-w-0 flex-1 items-center gap-2 border border-border-strong bg-surface px-3 sm:h-12 sm:gap-3 sm:px-4 transition-colors focus-within:border-foreground lg:max-w-[560px] lg:flex-1">
                    <Search className="h-[18px] w-[18px] shrink-0 text-muted" />
                    <input
                        ref={campoBusca}
                        type="text"
                        value={searchVal}
                        onChange={e => onBusca(e.target.value)}
                        placeholder={t('searchPlaceholder')}
                        aria-label={t('searchAria')}
                        className="min-w-0 flex-1 input-embutido border-0 bg-transparent p-0 text-sz-15 text-foreground shadow-none placeholder:text-muted focus:outline-hidden"
                    />
                    {hasActive && (
                        <button type="button" onClick={onLimpar} className="flex h-7 shrink-0 items-center justify-center bg-background px-2 text-sz-11 font-bold text-muted hover:text-foreground" aria-label={t('clearFilters')}>
                            <X className="h-3 w-3" /><span className="ml-1 hidden sm:inline">{t('clear')}</span>
                        </button>
                    )}
                </div>
                </BuscaRecolhivel>
                <div className="flex gap-2 overflow-x-auto max-sm:order-2 max-sm:-mr-4 max-sm:min-w-0 max-sm:flex-1 max-sm:pr-4 sm:max-lg:-mx-4 sm:max-lg:basis-[calc(100%+2rem)] sm:max-lg:px-4 max-sm:[&>*]:text-sz-13 lg:ml-auto lg:overflow-visible" role="group" aria-label={t('shortcutsAria')}>
                    <button type="button" onClick={() => onPapel('')} aria-pressed={roleVal === ''} className={chipListagem(roleVal === '')}>{t('all')}</button>
                    {papeis.map(o => (
                        <button key={o.value} type="button" onClick={() => onPapel(roleVal === o.value ? '' : o.value)} aria-pressed={roleVal === o.value} className={chipListagem(roleVal === o.value)}>{o.label}</button>
                    ))}
                </div>
            </div>
        </section>
    )
}
