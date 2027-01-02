import { useEffect, useState, type RefObject } from 'react'
import type { Anchor } from '@/components/ui/leitura/tipos'

/** Âncora da seção em leitura: fichas medem a posição; artigos observam interseção. Mantém a aba ativa à vista. */
export function useSecaoAtiva(pageAnchors: Anchor[], fixa: boolean, navRef: RefObject<HTMLDivElement | null>) {
    const [activeAnchor, setActiveAnchor] = useState<string>('')

    // Fichas: a seção atual é a última cujo topo já passou da linha de leitura. Mais firme que observar
    // interseção, que deixa a aba vazia nos vãos entre seções e depois de um salto de rolagem.
    useEffect(() => {
        if (!fixa || pageAnchors.length === 0) return
        let quadro = 0
        const medir = () => {
            quadro = 0
            let achada = ''
            for (const a of pageAnchors) {
                const el = document.getElementById(a.href.slice(1))
                if (el && el.getBoundingClientRect().top <= 180) achada = a.href
            }
            setActiveAnchor(achada)
        }
        const aoRolar = () => { if (!quadro) quadro = requestAnimationFrame(medir) }
        medir()
        window.addEventListener('scroll', aoRolar, { passive: true })
        return () => { window.removeEventListener('scroll', aoRolar); if (quadro) cancelAnimationFrame(quadro) }
    }, [fixa, pageAnchors])

    // Track active section via IntersectionObserver
    useEffect(() => {
        if (fixa || pageAnchors.length === 0) return
        const ids = pageAnchors.map(a => a.href.replace('#', ''))
        const elements = ids.map(id => document.getElementById(id)).filter(Boolean) as HTMLElement[]
        if (elements.length === 0) return

        // Persistent map so every callback sees the full picture, not just changed entries
        const visibilityMap = new Map<string, boolean>()
        elements.forEach(el => visibilityMap.set(el.id, false))

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(e => visibilityMap.set(e.target.id, e.isIntersecting))
                // Always pick the first section in DOM order that's in the active zone
                const first = elements.find(el => visibilityMap.get(el.id))
                if (first) setActiveAnchor('#' + first.id)
            },
            { rootMargin: '-10% 0px -60% 0px', threshold: 0 }
        )
        elements.forEach(el => observer.observe(el))
        return () => observer.disconnect()
    }, [fixa, pageAnchors])

    // Scroll active anchor into view in the nav bar
    useEffect(() => {
        if (!activeAnchor || !navRef.current) return
        const btn = navRef.current.querySelector(`[data-anchor="${activeAnchor}"]`) as HTMLElement | null
        if (btn) btn.scrollIntoView?.({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }, [activeAnchor, navRef])

    return [activeAnchor, setActiveAnchor] as const
}
