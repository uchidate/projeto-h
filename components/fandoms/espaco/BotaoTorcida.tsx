'use client'
/* eslint-disable react-hooks/set-state-in-effect -- remote/pendente state hydrates depois que a sessão resolve, mesmo padrão do ContentStateButton */

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'
import { getUserContentStates, setContentState } from '@/lib/wordpress/userApi'
import { estaPendente, alternarPendente } from '@/lib/estadoPendente'

/** Botão "Sou dessa torcida" da página de cada fandom: é o mesmo "seguir grupo" da conta. */
export function BotaoTorcida({ grupoId, ink, cor }: { grupoId: number | null; ink: string; cor: string }) {
    const t = useTranslations('client.fandoms')
    const { data: session, status } = useSession()
    const [marcada, setMarcada] = useState(false)
    const [pronto, setPronto] = useState(false)

    useEffect(() => {
        if (grupoId == null || status === 'loading') return
        if (!session?.user) {
            setMarcada(estaPendente('group', grupoId, 'following'))
            setPronto(true)
            return
        }
        let vivo = true
        getUserContentStates(null)
            .then(res => { if (vivo) setMarcada(res.states.some(s => s.objectType === 'group' && s.objectId === grupoId && s.state === 'following')) })
            .catch(() => {})
            .finally(() => { if (vivo) setPronto(true) })
        return () => { vivo = false }
    }, [grupoId, status, session])

    if (grupoId == null) return null

    const alternar = () => {
        if (!session?.user) {
            setMarcada(alternarPendente('group', grupoId, 'following'))
            return
        }
        setContentState(null, 'group', grupoId, marcada ? '' : 'following', 'following')
            .then(res => setMarcada(!!res.state))
            .catch(() => {})
    }

    return (
        <button type="button" aria-pressed={marcada} onClick={alternar} disabled={!pronto}
            className="touch-target inline-flex items-center px-5 py-3 text-[14px] font-black disabled:opacity-60"
            style={marcada ? { background: '#ffe14d', color: '#15102b' } : { background: ink, color: cor }}>
            {marcada ? t('yourFanClubBtn') : t('imOnBtn')}
        </button>
    )
}
