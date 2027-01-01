import { GroupKeyMetrics } from '@/components/groups/GroupKeyMetrics'

interface Stat {
    label: string
    value: string
    description?: string
    source_url?: string
    as_of?: string
}

interface Props {
    stats: Stat[]
    accent: string
}

/** Números do grupo vindos do campo `stats` do WordPress.
 *  Usa o mesmo desenho dos números-chave (`GroupKeyMetrics`): valor estático, com fonte
 *  e data de referência visíveis quando existirem. A contagem animada saiu de propósito:
 *  mostrava valores falsos durante a animação. */
export function GroupStatsNumbers({ stats, accent }: Props) {
    if (stats.length === 0) return null
    const metrics = stats.map(s => ({
        value: s.value,
        label: s.label,
        context: s.description || undefined,
        as_of: s.as_of || undefined,
        source_url: s.source_url || undefined,
    }))
    return <GroupKeyMetrics metrics={metrics} accent={accent} />
}
