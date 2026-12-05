/**
 * "Já vi" e "Quero ver" (2026-12-05): marcação do fã, só no aparelho, sem cadastro. Vale para qualquer
 * lugar que liste obras (ficha de artista hoje, guias depois), pela mesma chave.
 *
 * É escolha da pessoa, feita com um toque, mas segue a regra do histórico (`podeGuardarHistorico`): quem
 * recusou no banner marca só durante a visita, e nada é gravado.
 */
import { podeGuardarHistorico } from '@/lib/consent'

export type Marca = 'vi' | 'quero'
export type Marcas = Readonly<Record<string, Marca>>

const CHAVE = 'hh-obras-v1'
const MAXIMO = 500
const VAZIO: Marcas = {}

let atual: Marcas | null = null
const ouvintes = new Set<() => void>()

function ler(): Marcas {
    if (typeof window === 'undefined') return VAZIO
    try {
        const dados: unknown = JSON.parse(window.localStorage.getItem(CHAVE) ?? '{}')
        if (!dados || typeof dados !== 'object' || Array.isArray(dados)) return VAZIO
        // O conteúdo é do navegador da pessoa: valida em vez de confiar.
        return Object.fromEntries(Object.entries(dados).filter(([, v]) => v === 'vi' || v === 'quero')) as Marcas
    } catch {
        return VAZIO
    }
}

export function marcas(): Marcas {
    atual ??= ler()
    return atual
}

export function marcasNoServidor(): Marcas {
    return VAZIO
}

export function assinarMarcas(ouvir: () => void): () => void {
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

/** Tocar de novo na mesma marca desfaz; uma obra tem no máximo uma. */
export function alternarMarca(slug: string, marca: Marca): void {
    const { [slug]: antes, ...resto } = marcas()
    const entradas = Object.entries(antes === marca ? resto : { ...resto, [slug]: marca }).slice(-MAXIMO)
    atual = Object.fromEntries(entradas)
    if (podeGuardarHistorico()) {
        try {
            window.localStorage.setItem(CHAVE, JSON.stringify(atual))
        } catch {
            // Modo privado ou cota cheia: a marca vale só nesta visita.
        }
    }
    ouvintes.forEach(o => o())
}

export function __limparMarcasParaTeste(): void {
    atual = null
}
