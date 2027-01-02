import type { RefObject } from 'react'
import { Search, X, Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface Props {
    inputRef: RefObject<HTMLInputElement | null>
    isLoading: boolean
    query: string
    setQuery: (q: string) => void
    setActiveIndex: (i: number) => void
    temResultados: boolean
    activeIndex: number
    close: () => void
    handleSubmit: (e: React.FormEvent) => void
    handleInputKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void
}

/** A linha do topo: lupa, campo, limpar e ESC. */
export function CampoDeBusca({ inputRef, isLoading, query, setQuery, setActiveIndex, temResultados, activeIndex, close, handleSubmit, handleInputKeyDown }: Props) {
    const ta = useTranslations('client.acessibilidade')
    return (
        <form onSubmit={handleSubmit}>
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                {isLoading
                    ? <Loader2 size={20} className="shrink-0 text-accent animate-spin" />
                    : <Search size={20} className="shrink-0 text-muted" />
                }
                <input
                    ref={inputRef}
                    type="search"
                    value={query}
                    onChange={e => { setQuery(e.target.value); setActiveIndex(-1) }}
                    onKeyDown={handleInputKeyDown}
                    placeholder="Buscar artistas, doramas, grupos, artigos..."
                    className="flex-1 bg-transparent text-[16px] text-foreground placeholder:text-muted outline-hidden border-none p-0"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck="false"
                    role="combobox"
                    aria-expanded={temResultados}
                    aria-controls="quick-search-results"
                    aria-activedescendant={activeIndex >= 0 ? `quick-search-result-${activeIndex}` : undefined}
                />
                {query && (
                    <button
                        type="button"
                        onClick={() => setQuery('')}
                        className="flex h-6 w-6 items-center justify-center text-muted hover:text-foreground"
                        aria-label={ta('limparBusca')}
                    >
                        <X size={14} />
                    </button>
                )}
                <button
                    type="button"
                    onClick={close}
                    className="hidden sm:flex h-7 items-center gap-1 border border-border px-2 text-[11px] font-mono font-bold text-muted hover:text-foreground"
                    aria-label={ta('fechar')}
                >
                    ESC
                </button>
            </div>
        </form>
    )
}
