/**
 * Quantos links do site estão com navegação pendente agora.
 *
 * Cada `LocalizedLink` informa o `pending` oficial do `useLinkStatus` do Next;
 * a barra de progresso só lê este contador. Contador e não booleano porque dois
 * toques seguidos terminam em momentos diferentes.
 */
let pendentes = 0
const ouvintes = new Set<() => void>()

function avisar() {
    ouvintes.forEach((f) => f())
}

export function marcarPendente(): () => void {
    pendentes += 1
    avisar()
    let desfeito = false
    return () => {
        if (desfeito) return
        desfeito = true
        pendentes = Math.max(0, pendentes - 1)
        avisar()
    }
}

export function assinarPendencia(f: () => void): () => void {
    ouvintes.add(f)
    return () => { ouvintes.delete(f) }
}

export const haPendencia = () => pendentes > 0
export const semPendenciaNoServidor = () => false
