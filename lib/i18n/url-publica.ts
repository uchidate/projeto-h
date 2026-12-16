/**
 * Endereço público absoluto. É o único jeito de escrever `${SITE_URL}/alguma-pagina` no código
 * (conferido por `enderecos-publicos.test.ts`): o idioma entra aqui, não em cada chamada.
 *
 * O caminho é escrito sem prefixo (`/blog/x`); em português vira `/pt/blog/x`. A home em português
 * continua sendo o domínio puro. Arquivos (sitemap, feed, imagens) não passam por aqui.
 */
import { SITE_URL } from '@/lib/constants/site'
import { DEFAULT_LOCALE, type Locale } from './config'
import { localizarCaminho } from './localizar-caminho'

export function urlPublica(caminho: string, locale: Locale = DEFAULT_LOCALE): string {
    return `${SITE_URL}${localizarCaminho(caminho, locale)}`
}
