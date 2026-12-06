'use client'

import { useEffect } from 'react'
import { useLinkStatus } from 'next/link'
import { marcarPendente } from '@/lib/navegacao/pendencia'

/** Filho invisível de cada link: repassa o `pending` do Next à barra de progresso. */
export function IndicadorDeToque() {
    const { pending } = useLinkStatus()
    useEffect(() => (pending ? marcarPendente() : undefined), [pending])
    return null
}
