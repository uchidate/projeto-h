'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Search, X } from 'lucide-react'

/**
 * No celular a busca é um botão na linha dos filtros; o campo abre numa linha própria ao toque.
 * Do tablet para cima o campo fica sempre à vista, como antes.
 */
export function BuscaRecolhivel({ rotulo, aberta = false, className = '', children }: {
    rotulo: string
    /** Já nasce aberta quando há uma busca em andamento. */
    aberta?: boolean
    className?: string
    children: ReactNode
}) {
    const [abrir, setAbrir] = useState(aberta)
    const caixa = useRef<HTMLDivElement>(null)
    const alternar = () => {
        setAbrir(v => !v)
        if (!abrir) requestAnimationFrame(() => caixa.current?.querySelector('input')?.focus())
    }
    return (
        <>
            <button type="button" onClick={alternar} aria-label={rotulo} aria-expanded={abrir}
                className={`touch-target order-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border sm:hidden ${abrir ? 'border-foreground bg-foreground text-background' : 'border-border-strong bg-surface text-foreground'}`}>
                {abrir ? <X className="h-4 w-4" aria-hidden /> : <Search className="h-4 w-4" aria-hidden />}
            </button>
            <div ref={caixa} className={`${className} ${abrir ? 'max-sm:order-3 max-sm:basis-full' : 'max-sm:hidden'}`}>{children}</div>
        </>
    )
}
