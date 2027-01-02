'use client'
/* eslint-disable react-hooks/set-state-in-effect -- async search results reset keyboard selection */

import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { useQuickSearch } from '@/lib/hooks/useQuickSearch'
import { useWPSearch } from '@/hooks/useWPSearch'
import { trackSearch, trackSearchClick, trackProductClick } from '@/lib/analytics'
import { groupByType } from './busca-rapida/comum'
import { AtalhosDeBusca } from './busca-rapida/AtalhosDeBusca'
import { CampoDeBusca } from './busca-rapida/CampoDeBusca'
import { ListaDeResultados } from './busca-rapida/ListaDeResultados'
import { RodapeDoTeclado } from './busca-rapida/RodapeDoTeclado'
import { SemResultado } from './busca-rapida/SemResultado'
import { useTranslations } from 'next-intl'

export function QuickSearch() {
    const ta = useTranslations('client.acessibilidade')
    const isOpen = useQuickSearch(s => s.isOpen)
    const closeModal = useQuickSearch(s => s.close)
    const router = useRouter()
    const inputRef = useRef<HTMLInputElement>(null)
    const [query, setQuery] = useState('')
    const [activeIndex, setActiveIndex] = useState(-1)
    const { results: ranqueados, sugestoes, isLoading, erro } = useWPSearch(query)
    // Ordem de exibicao = ordem do teclado: setas e Enter percorrem o que se ve.
    const results = useMemo(() => groupByType(ranqueados).flatMap(g => g.items), [ranqueados])

    const close = () => { closeModal(); setQuery(''); setActiveIndex(-1) }

    // Os atalhos (⌘K, Esc) e o evento global vivem em QuickSearchMount: eles
    // precisam responder antes de este modal existir, já que ele só é baixado
    // quando abre. Duplicar aqui faria dois handlers se anularem no ⌘K.

    // Foco + lock scroll
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 60)
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = ''
        }
        return () => { document.body.style.overflow = '' }
    }, [isOpen])

    useEffect(() => {
        setActiveIndex(results.length > 0 ? 0 : -1)
    }, [results])

    // Registra a busca so quando a consulta fica parada: sem isso cada prefixo
    // digitado ("ella g", "ella gr"...) virava um evento, e falha da API contava
    // como "sem resultado".
    useEffect(() => {
        const q = query.trim()
        if (isLoading || erro || q.length < 2) return
        const t = setTimeout(() => trackSearch(q, results.length), 1200)
        return () => clearTimeout(t)
    }, [query, isLoading, erro, results])

    if (!isOpen) return null

    const handleSelect = (href: string) => {
        close()
        // Produto da loja: href é o link de afiliado (externo), não uma rota do site.
        if (/^https?:\/\//.test(href)) { window.location.href = href; return }
        router.push(href)
    }
    const selecionarResultado = (index: number) => {
        const r = results[index]
        if (!r) return
        trackSearchClick({ query: query.trim(), position: index + 1, type: r.type, href: r.href })
        if (r.type === 'store_product' && r.store) trackProductClick({ productId: r.id, store: r.store, contexto: 'busca_rapida', posicao: index + 1 })
        handleSelect(r.href)
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (activeIndex >= 0 && results[activeIndex]) {
            selecionarResultado(activeIndex)
        } else if (query.trim()) {
            handleSelect(`/search?q=${encodeURIComponent(query.trim())}`)
        }
    }

    const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (results.length === 0) return
        if (e.key === 'ArrowDown') {
            e.preventDefault()
            setActiveIndex(current => (current + 1) % results.length)
        }
        if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActiveIndex(current => current <= 0 ? results.length - 1 : current - 1)
        }
    }

    return createPortal(
        <div className="fixed inset-0 z-500 flex items-start justify-center pt-[10vh] px-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-xs"
                onClick={close}
                aria-hidden="true"
            />

            {/* Modal */}
            <div
                className="animate-fadeInUp relative w-full max-w-2xl overflow-hidden border border-border bg-background shadow-2xl"
                role="dialog"
                aria-modal="true"
                aria-label={ta('buscaRapida')}
            >
                <CampoDeBusca inputRef={inputRef} isLoading={isLoading} query={query} setQuery={setQuery} setActiveIndex={setActiveIndex}
                    temResultados={results.length > 0} activeIndex={activeIndex} close={close} handleSubmit={handleSubmit} handleInputKeyDown={handleInputKeyDown} />

                {/* Resultados */}
                <div className="max-h-[60vh] overflow-y-auto overscroll-contain">
                    {query.trim().length < 2 ? (
                        /* Atalhos quando sem query — reduz zero-state friction */
                        <AtalhosDeBusca handleSelect={handleSelect} />
                    ) : erro && !isLoading ? (
                        <div role="alert" className="px-4 py-10 text-center text-sm text-muted">
                            Não foi possível buscar agora. Tente de novo em instantes.
                        </div>
                    ) : results.length === 0 && !isLoading ? (
                        <SemResultado query={query} sugestoes={sugestoes} close={close} />
                    ) : (
                        <ListaDeResultados results={results} query={query} activeIndex={activeIndex} setActiveIndex={setActiveIndex} selecionarResultado={selecionarResultado} />
                    )}

                    {/* Busca expandida — sempre visível quando há query */}
                    {query.trim().length >= 2 && (
                        <div className="border-t border-border px-4 py-3">
                            <button
                                type="button"
                                onClick={() => handleSelect(`/search?q=${encodeURIComponent(query.trim())}`)}
                                className="flex w-full items-center gap-2 text-[13px] font-semibold text-accent hover:underline"
                            >
                                <Search size={14} />
                                Ver todos os resultados para &ldquo;{query}&rdquo;
                            </button>
                        </div>
                    )}
                </div>


                {/* Footer — instrução de teclado */}
                <RodapeDoTeclado />
            </div>
        </div>,
        document.body
    )
}
