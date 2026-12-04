import { getTranslations } from 'next-intl/server'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'

export type ChaveCapitulo = 'agora' | 'aprenda' | 'editoria' | 'reportagem' | 'dados' | 'jogue' | 'temas' | 'loja'

/**
 * Divisor numerado entre os grandes grupos da home: dá nome e cor a cada natureza de conteúdo
 * (Agora, Aprenda, Por editoria, Reportagem, Dados, Jogue, Temas, Loja) para a página ter hierarquia.
 */
export async function HomeCapitulo({ n, chave, cor, locale = DEFAULT_LOCALE }: { n: number; chave: ChaveCapitulo; cor: string; locale?: Locale }) {
    const t = await getTranslations({ locale, namespace: 'home.capitulos' })
    return (
        <div data-capitulo={chave} className="flex items-center gap-3 max-lg:items-stretch max-lg:pt-3">
            <span aria-hidden className="h-3 w-3 shrink-0 max-lg:h-auto max-lg:w-1.5 max-lg:rounded-full" style={{ backgroundColor: cor }} />
            {/* No celular, sem numeração: o mesmo cabeçalho em todos os blocos, com o que há ali. */}
            <h2 className="whitespace-nowrap font-mono text-[11px] font-black uppercase tracking-[0.18em] text-foreground max-lg:hidden">{`0${n} · ${t(`${chave}.titulo`)}`}</h2>
            <div className="min-w-0 lg:hidden">
                <h2 className="font-serif text-[24px] font-bold leading-tight tracking-[-0.02em] text-foreground first-letter:uppercase">{t(`${chave}.titulo`)}</h2>
                <p className="text-[12px] leading-snug text-muted">{t(`${chave}.sub`)}</p>
            </div>
            <span aria-hidden className="h-0.5 min-w-4 flex-1 opacity-35 max-lg:hidden" style={{ backgroundColor: cor }} />
            <span className="hidden whitespace-nowrap text-[12px] text-muted lg:block">{t(`${chave}.sub`)}</span>
        </div>
    )
}
