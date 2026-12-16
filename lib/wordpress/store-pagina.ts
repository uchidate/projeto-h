/**
 * Divide os produtos de uma página entre os blocos de loja (lateral, meio, prêmios, prateleira) sem repetir:
 * cada bloco recebe os próximos `pedidos[i]` ainda não usados, na ordem do ranking. `Infinity` leva o que sobrar.
 * Pool curto deixa os últimos blocos menores ou vazios (o bloco some) em vez de repetir o mesmo produto.
 */
export function repartirSemRepetir<T extends { id: number }>(pool: T[], pedidos: number[]): T[][] {
    const usados = new Set<number>()
    return pedidos.map(n => {
        const bloco: T[] = []
        for (const p of pool) {
            if (bloco.length >= n) break
            if (usados.has(p.id)) continue
            usados.add(p.id)
            bloco.push(p)
        }
        return bloco
    })
}
