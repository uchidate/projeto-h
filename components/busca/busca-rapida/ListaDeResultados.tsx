import Image from 'next/image'
import type { SearchResult } from '@/lib/search/types'
import { Destacado, groupByType, TYPE_LABEL } from './comum'

interface Props {
    results: SearchResult[]
    query: string
    activeIndex: number
    setActiveIndex: (i: number) => void
    selecionarResultado: (i: number) => void
}

/** Resultados agrupados por tipo; a ordem na tela é a ordem do teclado. */
export function ListaDeResultados({ results, query, activeIndex, setActiveIndex, selecionarResultado }: Props) {
    return (
    <div id="quick-search-results" role="listbox" className="py-2">
        {groupByType(results).map(({ type, items }) => (
            <div key={type}>
                <p className="px-4 pt-3 pb-1 text-[10px] font-black uppercase tracking-widest text-muted">
                    {TYPE_LABEL[type].plural}
                </p>
                {items.map((result) => {
                    const index = results.indexOf(result)
                    const meta = TYPE_LABEL[result.type]
                    return (
                        <div
                            id={`quick-search-result-${index}`}
                            key={`${result.type}-${result.id}`}
                            role="option"
                            aria-selected={index === activeIndex ? true : false}
                            tabIndex={0}
                            onClick={() => selecionarResultado(index)}
                            onMouseEnter={() => setActiveIndex(index)}
                            onKeyDown={e => e.key === 'Enter' && selecionarResultado(index)}
                            className={`flex w-full cursor-pointer items-center gap-3 px-4 py-2 text-left transition-colors ${
                                index === activeIndex ? 'bg-surface' : 'hover:bg-surface'
                            }`}
                        >
                            <div className="h-9 w-9 shrink-0 overflow-hidden bg-surface">
                                {result.thumbnail ? (
                                    <Image
                                        src={result.thumbnail}
                                        alt={result.title}
                                        width={36}
                                        height={36}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <span className="flex h-full w-full items-center justify-center text-muted">
                                        {meta?.icon}
                                    </span>
                                )}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-[13px] font-semibold text-foreground">
                                    <Destacado texto={result.title} consulta={query} />
                                </p>
                                {(result.alias || result.subtitle) && (
                                    <p className="truncate text-[11px] text-muted">
                                        {result.alias && <Destacado texto={result.alias} consulta={query} />}
                                        {result.alias && result.subtitle && ' · '}
                                        {result.subtitle}
                                    </p>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        ))}
    </div>
    )
}
