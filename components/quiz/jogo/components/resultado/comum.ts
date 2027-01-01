import type { useTranslations } from 'next-intl'

/** Tradutor do quiz (namespace client.quiz). */
export type T = ReturnType<typeof useTranslations<'client.quiz'>>

export const SOMBRA = 'shadow-[5px_5px_0_#15102b] dark:shadow-[5px_5px_0_#000]'

export type PlacarPorCategoria = Record<string, { correct: number; total: number }>


