'use client'

import { useEffect } from 'react'

/**
 * No celular o elenco fica no topo (`#elenco-celular`) e a seção `#elenco` some. A aba "Elenco" aponta para
 * `#elenco` nos dois tamanhos; aqui o toque vai para onde o elenco está de fato.
 */
export function AncoraElencoCelular() {
    useEffect(() => {
        const aoTocar = (e: MouseEvent) => {
            const link = (e.target as Element | null)?.closest?.('a[href="#elenco"]')
            if (!link || !window.matchMedia?.('(max-width: 1023px)').matches) return
            e.preventDefault()
            document.getElementById('elenco-celular')?.scrollIntoView({ behavior: 'smooth' })
        }
        document.addEventListener('click', aoTocar)
        return () => document.removeEventListener('click', aoTocar)
    }, [])
    return null
}
