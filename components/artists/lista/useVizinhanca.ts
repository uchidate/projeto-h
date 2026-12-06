'use client'

import { useMemo, useSyncExternalStore } from 'react'
import { interpretarContexto, lerContextoCru, vizinhos, type Vizinhanca } from '@/lib/artists/listaContexto'

const nenhum = () => () => { /* o contexto só muda na lista, em outra página */ }

/** Vizinhos do artista na lista de onde a pessoa veio; nulo para quem chegou direto na ficha. */
export function useVizinhanca(slug: string): Vizinhanca | null {
    const cru = useSyncExternalStore(nenhum, lerContextoCru, () => '')
    return useMemo(() => vizinhos(interpretarContexto(cru), slug), [cru, slug])
}
