'use client'

import { useEffect } from 'react'
import { registrarVisita } from '@/lib/events/meus-grupos'

/** Não desenha nada: só anota, neste navegador, que o leitor passou pela ficha deste grupo. */
export function MarcarGrupoVisto({ grupoId }: { grupoId: number }) {
    useEffect(() => {
        registrarVisita(window.localStorage, grupoId)
    }, [grupoId])
    return null
}
