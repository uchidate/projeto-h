'use client'

import type { ReactNode } from 'react'
import { AbasDeConteudo } from '@/components/ui/AbasDeConteudo'
import { MuralDeTrofeus } from '@/components/blocks/MuralDeTrofeus'
import { GroupErasTimeline } from './GroupErasTimeline'

interface Props {
    curiosidades: string[]
    accent: string
    groupName: string
}

export function GroupFactsTabbed({ curiosidades, accent, groupName }: Props) {
    const facts = curiosidades.filter(c => !c.startsWith('HISTÓRICO|'))
    const history = curiosidades.filter(c => c.startsWith('HISTÓRICO|'))
    const hasFacts = facts.length > 0
    const hasHistory = history.length > 0

    const abas = [
        hasHistory && { id: 'timeline', rotulo: `Timeline · ${history.length}`, node: <GroupErasTimeline historico={curiosidades} accent={accent} groupName={groupName} /> },
        hasFacts && { id: 'conquistas', rotulo: `Conquistas · ${facts.length}`, node: <MuralDeTrofeus curiosidades={curiosidades} accent={accent} groupName={groupName} /> },
    ].filter(Boolean) as Array<{ id: string; rotulo: string; node: ReactNode }>

    if (abas.length === 0) return null

    return (
        <section id="conquistas" className="scroll-mt-(--scroll-anchor-offset,106px)">
            {abas.length > 1
                ? <AbasDeConteudo abas={abas} rotuloDoGrupo={groupName} cor={accent} soAtiva className="mb-6" />
                : abas[0].node}
        </section>
    )
}
