'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { gravarTrilha, lerTrilha, registrar } from '@/lib/navegacao/trilha'

/**
 * O nome da página, do <h1>. Só o texto do próprio título: o ponto decorativo, o contador
 * ("3.432") e demais enfeites ficam em elementos aninhados e não entram.
 */
function rotuloDaPagina(): string | null {
    const h1 = document.querySelector('h1')
    if (!h1) return null
    const proprio = Array.from(h1.childNodes).filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent ?? '').join('')
    const texto = (proprio.trim() || h1.textContent || '').replace(/\s+/g, ' ').trim().replace(/\.$/, '')
    return texto ? texto.slice(0, 80) : null
}

/**
 * Anota por onde a pessoa passa (ver lib/navegacao/trilha), para o "‹" das fichas saber
 * para onde voltar. Não desenha nada.
 */
export function RastroDeNavegacao() {
    const caminho = usePathname()
    const viaHistorico = useRef(false)

    useEffect(() => {
        const aoVoltar = () => { viaHistorico.current = true }
        window.addEventListener('popstate', aoVoltar)
        return () => window.removeEventListener('popstate', aoVoltar)
    }, [])

    useEffect(() => {
        if (!caminho) return
        const veioDoHistorico = viaHistorico.current
        viaHistorico.current = false
        gravarTrilha(registrar(lerTrilha(), { caminho, rotulo: null }, veioDoHistorico))
        // O título da página só existe depois que ela desenha.
        const espera = window.setTimeout(() => {
            const pilha = lerTrilha()
            const topo = pilha[pilha.length - 1]
            const rotulo = rotuloDaPagina()
            if (topo?.caminho === caminho && rotulo && rotulo !== topo.rotulo) gravarTrilha([...pilha.slice(0, -1), { caminho, rotulo }])
        }, 500)
        return () => window.clearTimeout(espera)
    }, [caminho])

    return null
}
