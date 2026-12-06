'use client'

import { useEffect } from 'react'
import { alturaDaAncora } from '@/lib/ancora-google'

/**
 * Publica em `--ancora-h` (no <html>) a altura que o anúncio âncora do Google ocupa no rodapé, ou
 * 0 quando não há. Todas as peças flutuantes do rodapé se posicionam por essa variável, para ficar
 * acima do anúncio e não debaixo dele. Não desenha nada.
 *
 * O anúncio entra e sai do DOM e muda de tamanho depois de a página abrir. Observa só o que muda
 * junto com ele (nós novos e os atributos de estado do anúncio, nunca `style`, que a rolagem
 * atualiza o tempo todo) e mede com um atraso curto, para não forçar layout a cada mutação.
 */
export function AlturaDaAncora() {
    useEffect(() => {
        const raiz = document.documentElement
        let espera = 0
        let ultimo = -1
        const medir = () => {
            espera = 0
            const altura = alturaDaAncora(document, window.innerHeight)
            if (altura === ultimo) return
            ultimo = altura
            raiz.style.setProperty('--ancora-h', `${altura}px`)
        }
        const agendar = () => { if (!espera) espera = window.setTimeout(medir, 120) }
        medir()
        const observador = new MutationObserver(agendar)
        observador.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-anchor-status', 'data-vignette-loaded', 'data-ad-status'] })
        window.addEventListener('resize', agendar)
        return () => {
            observador.disconnect()
            window.removeEventListener('resize', agendar)
            window.clearTimeout(espera)
            raiz.style.removeProperty('--ancora-h')
        }
    }, [])

    return null
}
