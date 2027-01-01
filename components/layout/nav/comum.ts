import type { useTranslations } from 'next-intl'

/** Tradutor do cabeçalho (namespace client). */
export type T = ReturnType<typeof useTranslations<'client'>>

export type ItemDoMenu = { href: string; label: string }


