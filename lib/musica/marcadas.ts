/**
 * "Já ouvi" e "Favorita" (2026-12-05): marcação do fã, só no aparelho. As duas são independentes (a
 * favorita costuma ter sido ouvida). Mesma regra de `lib/obras/marcadas.ts`: quem recusou o banner marca só
 * durante a visita.
 */
import { podeGuardarHistorico } from '@/lib/consent'

export type MarcaMusica = 'ouvi' | 'favorita'
export type MarcasMusica = Readonly<Record<MarcaMusica, readonly string[]>>

const CHAVE = 'hh-musicas-v1'
const MAXIMO = 500
const VAZIO: MarcasMusica = { ouvi: [], favorita: [] }

let atual: MarcasMusica | null = null
const ouvintes = new Set<() => void>()

const textos = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])

function ler(): MarcasMusica {
    if (typeof window === 'undefined') return VAZIO
    try {
        const dados = JSON.parse(window.localStorage.getItem(CHAVE) ?? '{}') as Partial<Record<MarcaMusica, unknown>> | null
        return { ouvi: textos(dados?.ouvi), favorita: textos(dados?.favorita) }
    } catch {
        return VAZIO
    }
}

export function marcasMusica(): MarcasMusica {
    atual ??= ler()
    return atual
}

export function marcasMusicaNoServidor(): MarcasMusica {
    return VAZIO
}

export function assinarMarcasMusica(ouvir: () => void): () => void {
    ouvintes.add(ouvir)
    const outraAba = (e: StorageEvent) => {
        if (e.key !== CHAVE) return
        atual = null
        ouvir()
    }
    window.addEventListener('storage', outraAba)
    return () => {
        ouvintes.delete(ouvir)
        window.removeEventListener('storage', outraAba)
    }
}

export function alternarMarcaMusica(id: string, marca: MarcaMusica): void {
    const antes = marcasMusica()
    const lista = antes[marca].includes(id) ? antes[marca].filter(x => x !== id) : [...antes[marca], id].slice(-MAXIMO)
    atual = { ...antes, [marca]: lista }
    if (podeGuardarHistorico()) {
        try {
            window.localStorage.setItem(CHAVE, JSON.stringify(atual))
        } catch {
            // Modo privado ou cota cheia: a marca vale só nesta visita.
        }
    }
    ouvintes.forEach(o => o())
}

export function __limparMarcasMusicaParaTeste(): void {
    atual = null
}
