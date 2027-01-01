import { formatNumber } from '@/lib/i18n/format'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'

/** Nota de produção com uma casa decimal, no formato do idioma ("8,3" em português, "8.3" em inglês).
 *  Um endereço só: cartões, heróis, barra lateral e destaques mostram a mesma nota do mesmo jeito. */
export function formatarNota(nota: number | string, locale: Locale | string = DEFAULT_LOCALE): string {
    return formatNumber(Number(nota), { minimumFractionDigits: 1, maximumFractionDigits: 1 }, locale as Locale)
}
