'use client'

import { useRef, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * Fileira de cartões com botões de anterior/próximo (visíveis também no celular, onde o gesto de arrastar
 * nem sempre é descoberto). Sem barra de rolagem; o arrastar com o dedo continua funcionando.
 */
export function FaixaComSetas({ children, className = '', rotuloAnterior = 'Produtos anteriores', rotuloProximo = 'Mais produtos', setasNoCelular = false }: {
    children: ReactNode
    className?: string
    rotuloAnterior?: string
    rotuloProximo?: string
    /** No celular o gesto de arrastar basta; as setas só aparecem aí quando pedido. */
    setasNoCelular?: boolean
}) {
    const faixa = useRef<HTMLDivElement>(null)
    const rolar = (sentido: 1 | -1) => faixa.current?.scrollBy({ left: sentido * faixa.current.clientWidth * 0.85, behavior: 'smooth' })
    const botao = `absolute top-1/2 z-10 ${setasNoCelular ? 'flex' : 'hidden sm:flex'} h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-accent-a11y shadow-lg transition hover:scale-105 hover:bg-accent-a11y hover:text-white`
    return (
        <div className="relative">
            <div ref={faixa} className={`flex snap-x snap-mandatory items-stretch overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}>
                {children}
            </div>
            <button type="button" aria-label={rotuloAnterior} onClick={() => rolar(-1)} className={`${botao} left-1`}><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" aria-label={rotuloProximo} onClick={() => rolar(1)} className={`${botao} right-1`}><ChevronRight className="h-5 w-5" /></button>
        </div>
    )
}
