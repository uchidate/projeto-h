import type { getTranslations } from 'next-intl/server'

/** Tradutor da listagem do blog (namespace client.blogLista). */
export type T = Awaited<ReturnType<typeof getTranslations<'client.blogLista'>>>

export type MapaDeCategorias = Record<number, { name: string; slug: string }>


