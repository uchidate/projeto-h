import { useEffect, type RefObject } from 'react'

/**
 * Publica a altura desta barra em `--reading-bar-h`.
 *
 * Quatro componentes já liam essa variável — as fichas de grupo e fandom, o
 * calendário e a barra lateral do blog — mas NINGUÉM a definia: todos caíam
 * no fallback de 42px, um número chutado que ninguém media. Quando a barra
 * some, o valor tem que ir a zero, senão o que vem abaixo fica com um vão.
 *
 * Mesmo contrato do `--site-header-h`: quem ocupa espaço fixo publica sua
 * altura, e quem se posiciona abaixo lê — em vez de cada um adivinhar.
 */
export function useAlturaDaBarra(barraRef: RefObject<HTMLDivElement | null>, navRef: RefObject<HTMLDivElement | null>, visible: boolean, vidro: boolean) {
    useEffect(() => {
        const raiz = document.documentElement
        const barra = barraRef.current
        if (!barra) return
        const atualizar = () => {
            raiz.style.setProperty(
                '--reading-bar-h',
                visible ? `${Math.ceil(barra.offsetHeight)}px` : '0px',
            )
            raiz.style.setProperty('--reading-bar-abas-h', vidro && navRef.current ? `${Math.ceil(navRef.current.offsetHeight)}px` : '0px')
        }
        atualizar()
        const ro = new ResizeObserver(atualizar)
        ro.observe(barra)
        return () => {
            ro.disconnect()
            raiz.style.removeProperty('--reading-bar-h')
            raiz.style.removeProperty('--reading-bar-abas-h')
        }
    }, [barraRef, navRef, visible, vidro])
}
