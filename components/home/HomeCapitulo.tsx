import { getTranslations } from 'next-intl/server'
import { DivisorNumerado } from '@/components/ui/DivisorNumerado'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'

export type ChaveCapitulo = 'agora' | 'aprenda' | 'editoria' | 'reportagem' | 'dados' | 'jogue' | 'temas' | 'loja'

/**
 * Divisor numerado entre os grandes grupos da home: dá nome e cor a cada natureza de conteúdo
 * (Agora, Aprenda, Por editoria, Reportagem, Dados, Jogue, Temas, Loja) para a página ter hierarquia.
 */
export async function HomeCapitulo({ n, chave, cor, locale = DEFAULT_LOCALE }: { n: number; chave: ChaveCapitulo; cor: string; locale?: Locale }) {
    const t = await getTranslations({ locale, namespace: 'home.capitulos' })
    return <DivisorNumerado n={n} chave={chave} cor={cor} titulo={t(`${chave}.titulo`)} sub={t(`${chave}.sub`)} cabecalhoNoCelular />
}
