import type { getTranslations } from 'next-intl/server'
import type { WPFood } from '@/lib/wordpress/types'

/** Tradutor da ficha de comida (namespace entity.food.ui). */
export type Ui = Awaited<ReturnType<typeof getTranslations<'entity.food.ui'>>>

/** Campos ACF da comida, como a página os lê. */
export type AcfComida = NonNullable<WPFood['acf']>
