'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { assinarPendencia, haPendencia, semPendenciaNoServidor } from '@/lib/navegacao/pendencia'
import { useTranslations } from 'next-intl'

/** Abaixo disso a página costuma já estar pronta (prefetch): a barra só atrapalharia. */
const ATRASO_MS = 120

/**
 * Fio de progresso no topo enquanto a próxima página carrega.
 *
 * O site não tem `loading.tsx`: ao tocar num link, nada muda até o servidor
 * responder, e no celular isso parece toque perdido (e vira segundo toque).
 * Quem diz que há navegação em andamento é o próprio Next (`useLinkStatus`,
 * por link); a barra acende 120 ms depois e apaga quando o Next conclui, falha
 * ou cancela, sem heurística de clique.
 */
export function BarraDeNavegacao() {
    const ta = useTranslations('client.acessibilidade')
    const pendente = useSyncExternalStore(assinarPendencia, haPendencia, semPendenciaNoServidor)
    const [visivel, setVisivel] = useState(false)

    useEffect(() => {
        if (!pendente) return
        const t = setTimeout(() => setVisivel(true), ATRASO_MS)
        return () => { clearTimeout(t); setVisivel(false) }
    }, [pendente])

    if (!pendente || !visivel) return null
    return (
        <div role="progressbar" aria-label={ta('carregando')} aria-busy="true" className="pointer-events-none fixed inset-x-0 top-0 z-[2000] h-[3px] overflow-hidden">
            <div className="barra-navegacao h-full w-full bg-accent" />
        </div>
    )
}
