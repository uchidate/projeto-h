'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { anteriorDe, lerTrilha, type Parada } from '@/lib/navegacao/trilha'

/**
 * Para onde o "‹" de uma ficha leva. Com uma página anterior dentro do site, volta ao histórico
 * (o navegador devolve a rolagem, os filtros e o "ver mais" de onde a pessoa estava) e o rótulo
 * é o nome dela. Sem anterior (chegou por busca, link externo ou aba nova), o link de verdade
 * (`href`) leva à lista da seção, com o rótulo padrão.
 */
export function useDestinoDoVoltar(rotuloPadrao: string) {
    const caminho = usePathname()
    const [anterior, setAnterior] = useState<Parada | null>(null)

    useEffect(() => {
        // Depois de o rastreador gravar esta chegada na trilha.
        const espera = window.setTimeout(() => setAnterior(caminho ? anteriorDe(lerTrilha(), caminho) : null), 60)
        return () => window.clearTimeout(espera)
    }, [caminho])

    const aoClicar = (e: React.MouseEvent) => {
        if (!anterior || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        // A vinheta do Google empilha uma entrada (#google_vignette) no histórico: um passo só a
        // desfaria e a pessoa continuaria na mesma ficha. Pula também a vinheta.
        window.history.go(window.location.hash.startsWith('#google_vignette') ? -2 : -1)
    }

    return { rotulo: anterior?.rotulo || rotuloPadrao, aoClicar, voltaAoHistorico: anterior !== null }
}
