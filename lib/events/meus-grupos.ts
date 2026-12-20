/**
 * Grupos que o leitor visitou, guardados só no navegador (sem cadastro, sem enviar nada ao servidor).
 * A agenda do fã usa a lista para abrir em quem ele acompanha. O mais recente vem primeiro.
 */
export const CHAVE_GRUPOS_VISTOS = 'hh:grupos-vistos'
const MAXIMO = 12

export function lerGruposVistos(armazenamento: Pick<Storage, 'getItem'> | null): number[] {
    try {
        const bruto = armazenamento?.getItem(CHAVE_GRUPOS_VISTOS)
        const lista: unknown = bruto ? JSON.parse(bruto) : []
        return Array.isArray(lista) ? lista.filter((n): n is number => Number.isInteger(n) && n > 0).slice(0, MAXIMO) : []
    } catch {
        return []
    }
}

/** Põe o grupo na frente da lista, sem repetir e sem passar do limite. */
export function comVisita(lista: number[], grupoId: number): number[] {
    return [grupoId, ...lista.filter(id => id !== grupoId)].slice(0, MAXIMO)
}

export function registrarVisita(armazenamento: Pick<Storage, 'getItem' | 'setItem'> | null, grupoId: number): void {
    if (!armazenamento || !Number.isInteger(grupoId) || grupoId <= 0) return
    try {
        armazenamento.setItem(CHAVE_GRUPOS_VISTOS, JSON.stringify(comVisita(lerGruposVistos(armazenamento), grupoId)))
    } catch {
        // Navegação privada ou cota cheia: sem a lista, a agenda abre como sempre.
    }
}

/** Quem o leitor já visitou vem primeiro (do mais recente); os demais mantêm a ordem que tinham. */
export function ordenarPorVisita<T extends { id: number }>(grupos: T[], vistos: number[]): T[] {
    const posicao = (id: number) => { const i = vistos.indexOf(id); return i < 0 ? Infinity : i }
    return [...grupos].sort((a, b) => {
        const pa = posicao(a.id), pb = posicao(b.id)
        if (pa === pb) return 0
        return pa < pb ? -1 : 1
    })
}
