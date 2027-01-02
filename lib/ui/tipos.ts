import type { ReactNode } from 'react'

/** Um fato de ficha (rótulo, valor e descrição opcional), como entra na grade de fatos. */
export type FactItem = { label: ReactNode; value: ReactNode; description?: ReactNode }

/** Uma pergunta e resposta do bloco de perguntas frequentes da entidade. */
export type EntityFAQItem = {
    question: string
    answer: string
}
