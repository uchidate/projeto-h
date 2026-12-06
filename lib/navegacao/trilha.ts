/**
 * Trilha de navegação da aba: as páginas do site por onde a pessoa passou, na ordem.
 * Serve para o "‹" das fichas saber para onde voltar (a página de onde a pessoa veio,
 * não sempre o topo da lista) e dizer o nome do destino.
 *
 * Fica em sessionStorage: é por aba, como o próprio histórico do navegador, então os dois
 * andam juntos. Sem rótulo gravado, quem usa cai no nome padrão da seção.
 */

export interface Parada {
    caminho: string
    rotulo: string | null
}

export const CHAVE_TRILHA = 'hh:trilha:v1'
const LIMITE = 30

/**
 * Registra a chegada em `atual`. `viaHistorico` diz se a chegada veio de voltar/avançar do
 * navegador: só aí repetir a penúltima página significa "voltou". Um link para uma página
 * já visitada é uma navegação nova e entra na trilha, como entra no histórico.
 */
export function registrar(pilha: Parada[], atual: Parada, viaHistorico: boolean): Parada[] {
    const topo = pilha[pilha.length - 1]
    if (topo?.caminho === atual.caminho) {
        return [...pilha.slice(0, -1), { caminho: atual.caminho, rotulo: atual.rotulo ?? topo.rotulo }]
    }
    if (viaHistorico && pilha[pilha.length - 2]?.caminho === atual.caminho) {
        const volta = pilha.slice(0, -1)
        const meio = volta[volta.length - 1]
        return [...volta.slice(0, -1), { caminho: atual.caminho, rotulo: atual.rotulo ?? meio.rotulo }]
    }
    return [...pilha, atual].slice(-LIMITE)
}

/** A página de onde a pessoa veio, se a trilha termina em `caminhoAtual`. */
export function anteriorDe(pilha: Parada[], caminhoAtual: string): Parada | null {
    if (pilha[pilha.length - 1]?.caminho !== caminhoAtual) return null
    return pilha[pilha.length - 2] ?? null
}

export function lerTrilha(): Parada[] {
    try {
        const cru = window.sessionStorage.getItem(CHAVE_TRILHA)
        const lista: unknown = cru ? JSON.parse(cru) : []
        if (!Array.isArray(lista)) return []
        return lista.filter((p): p is Parada => typeof p?.caminho === 'string')
            .map(p => ({ caminho: p.caminho, rotulo: typeof p.rotulo === 'string' ? p.rotulo : null }))
    } catch {
        return []
    }
}

export function gravarTrilha(pilha: Parada[]): void {
    try {
        window.sessionStorage.setItem(CHAVE_TRILHA, JSON.stringify(pilha))
    } catch { /* sem armazenamento de sessão: o "‹" cai no destino padrão */ }
}
