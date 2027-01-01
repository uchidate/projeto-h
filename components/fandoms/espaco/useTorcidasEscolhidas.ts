'use client'
/* eslint-disable react-hooks/set-state-in-effect -- remote/pendente state hydrates depois que a sessão resolve, mesmo padrão do ContentStateButton */

import { useCallback, useEffect, useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import { getUserContentStates, setContentState } from '@/lib/wordpress/userApi'
import { alternarPendente, lerPendentes } from '@/lib/estadoPendente'

/**
 * "Sou dessa torcida" É "seguir o grupo principal da torcida" — a mesma marcação que
 * aparece na ficha do grupo (ContentStateButton). Sem conta, o clique fica pendente no
 * navegador (lib/estadoPendente) e é fundido na conta no login, do mesmo jeito que
 * favoritos e "seguir artista" já funcionam. Isso substitui o antigo `hh:torcidas`
 * (só no navegador, nunca sincronizava) por um único sistema de conta pro site inteiro.
 */
export function useTorcidasEscolhidas() {
    const { data: session, status } = useSession()
    const [idsEscolhidos, setIdsEscolhidos] = useState<number[]>([])
    const [pronto, setPronto] = useState(false)
    // Avisos que chegam enquanto a conta é consultada (a fusão dos favoritos
    // anônimos logo após o login): a resposta pode ser anterior a eles.
    const avisados = useRef(new Map<number, boolean>())

    useEffect(() => {
        if (status === 'loading') return
        if (!session?.user) {
            setIdsEscolhidos(lerPendentes().filter(p => p.objectType === 'group' && p.state === 'following').map(p => p.objectId))
            setPronto(true)
            return
        }
        let vivo = true
        avisados.current.clear()
        getUserContentStates(null)
            .then(res => {
                if (!vivo) return
                const ids = new Set(res.states.filter(s => s.objectType === 'group' && s.state === 'following').map(s => s.objectId))
                avisados.current.forEach((segue, id) => { if (segue) ids.add(id); else ids.delete(id) })
                setIdsEscolhidos([...ids])
            })
            .catch(() => {})
            .finally(() => { if (vivo) setPronto(true) })
        return () => { vivo = false }
    }, [status, session])

    // Duas mãos: seguir um grupo direto na ficha dele também atualiza aqui, sem recarregar.
    useEffect(() => {
        function aoMudar(event: Event) {
            const detail = (event as CustomEvent<{ objectId: number; objectType: string; state: string; removeState?: string }>).detail
            if (!detail || detail.objectType !== 'group') return
            if (detail.state === 'following' || detail.removeState === 'following') {
                avisados.current.set(detail.objectId, detail.state === 'following')
            }
            if (detail.state === 'following') {
                setIdsEscolhidos(prev => prev.includes(detail.objectId) ? prev : [...prev, detail.objectId])
            } else if (detail.removeState === 'following') {
                setIdsEscolhidos(prev => prev.filter(id => id !== detail.objectId))
            }
        }
        window.addEventListener('oc-content-state:changed', aoMudar)
        return () => window.removeEventListener('oc-content-state:changed', aoMudar)
    }, [])

    const alternar = useCallback((grupoId: number) => {
        const ativo = idsEscolhidos.includes(grupoId)
        if (!session?.user) {
            const ligou = alternarPendente('group', grupoId, 'following')
            setIdsEscolhidos(prev => ligou ? [...prev, grupoId] : prev.filter(id => id !== grupoId))
            window.dispatchEvent(new CustomEvent('oc-content-state:changed', {
                detail: { objectId: grupoId, objectType: 'group', state: ligou ? 'following' : '', removeState: ligou ? undefined : 'following' },
            }))
            return
        }
        setContentState(null, 'group', grupoId, ativo ? '' : 'following', 'following')
            .then(res => {
                setIdsEscolhidos(prev => res.state ? (prev.includes(grupoId) ? prev : [...prev, grupoId]) : prev.filter(id => id !== grupoId))
                window.dispatchEvent(new CustomEvent('oc-content-state:changed', {
                    detail: { objectId: grupoId, objectType: 'group', state: res.state, removeState: ativo ? 'following' : undefined },
                }))
            })
            .catch(() => {})
    }, [idsEscolhidos, session])

    return { idsEscolhidos, alternar, pronto }
}
