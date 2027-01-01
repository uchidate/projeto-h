import type { Hub } from './modelo'
import { FilterChip, TYPE_LABELS, KNOWN_YEARS, KNOWN_TYPES, KNOWN_PLATFORMS } from './comum'

/** Seção do guia: Filtros. */
export function SecaoFiltros({ f }: { f: Hub }) {
    const { activePlatform, activeType, activeYear, buildHref, hasFilters, hub, showPlatform, showType, showYear } = f
    return (
        <>
        {hasFilters && (
            <section aria-label="Filtros do guia" className="page-wrap pb-1 pt-1">
                <div className="flex flex-col gap-2.5 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-7 lg:gap-y-2">
                    {showType && (
                        <div className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
                            <span className="font-mono text-[10px] font-black uppercase tracking-widest text-muted shrink-0">Tipo</span>
                            <FilterChip label="Todos" href={buildHref({ type: hub.filter.type ? 'all' : '' })} active={hub.filter.type ? activeType === 'all' : !activeType} />
                            {KNOWN_TYPES.map(t => (
                                <FilterChip key={t} label={TYPE_LABELS[t]} href={buildHref({ type: t })} active={activeType === t} />
                            ))}
                        </div>
                    )}
                    {showPlatform && (
                        <div className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
                            <span className="font-mono text-[10px] font-black uppercase tracking-widest text-muted shrink-0">Plataforma</span>
                            <FilterChip label="Todas" href={buildHref({ platform: '' })} active={!activePlatform} />
                            {KNOWN_PLATFORMS.map(p => (
                                <FilterChip key={p} label={p} href={buildHref({ platform: p })} active={activePlatform === p} />
                            ))}
                        </div>
                    )}
                    {showYear && (
                        <div className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
                            <span className="font-mono text-[10px] font-black uppercase tracking-widest text-muted shrink-0">Ano</span>
                            <FilterChip label="Todos" href={buildHref({ year: '' })} active={!activeYear} />
                            {KNOWN_YEARS.slice(0, 10).map(y => (
                                <FilterChip key={y} label={y} href={buildHref({ year: y })} active={activeYear === y} />
                            ))}
                        </div>
                    )}
                </div>
            </section>
        )}
        </>
    )
}
