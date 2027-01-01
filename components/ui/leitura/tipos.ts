import type { useTranslations } from 'next-intl'

export interface Anchor { href: string; label: string }
export interface Passo { href: string; label: string }
/** Páginas do mesmo nível (ex.: outros integrantes do grupo), para trocar sem voltar à lista. */
export interface Irmaos { grupo: string; itens: Passo[] }
export interface SugestaoDaFaixa { href: string; nome: string; foto: string | null; texto: string; motivo: string; papel?: string | null }
export interface Sugestoes {
    /** Lista de onde a pessoa veio, quando veio de uma. */
    origem?: { rotulo: string; href: string } | null
    /** Atalho › na barra: o próximo da lista de origem. */
    proximo?: { href: string; nome: string } | null
    itens: SugestaoDaFaixa[]
}

/** Tradutor da barra (client.readingBar) e do cliente em geral (client). */
export type TBarra = ReturnType<typeof useTranslations<'client.readingBar'>>
export type TCliente = ReturnType<typeof useTranslations<'client'>>
