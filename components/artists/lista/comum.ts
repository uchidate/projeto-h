import type { useTranslations } from 'next-intl'

/** Tradutor da listagem de artistas (namespace client.artistsLista). */
export type T = ReturnType<typeof useTranslations<'client.artistsLista'>>

export const SERIF = 'font-[family-name:var(--font-playfair)]'

