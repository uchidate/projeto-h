import Link from '@/components/i18n/LocalizedLink'
import type { Locale } from '@/lib/i18n/config'
import { CATEGORY_META, CONTENT_LINKS, hrefDoLink } from '../../lib/config'
import type { T } from './comum'

interface Props {
    weakestCat: string
    nomeCat: (c: string | undefined) => string
    locale: Locale
    t: T
}

/** Correlação com conteúdo — baseada na categoria mais fraca. */
export function EstudeCategoria({ weakestCat, nomeCat, locale, t }: Props) {
    return (
            <div className="border-t border-border pt-8">
                <p className="text-[10px] font-black uppercase tracking-[0.15em] text-muted mb-1">
                    {t('res.estude')}{' '}
                    <span className={CATEGORY_META[weakestCat]?.color}>{nomeCat(weakestCat)}</span>
                </p>
                <p className="text-[12px] text-muted mb-4">{t('res.dificuldade')}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {(CONTENT_LINKS[weakestCat] ?? CONTENT_LINKS['all']).map(({ chave, Icon }) => (
                        <Link key={chave} href={hrefDoLink(chave, locale)}
                            className="flex items-center sm:flex-col gap-3 sm:gap-2 border border-border bg-surface px-4 py-3 sm:p-4 sm:text-center hover:border-accent/50 hover:bg-accent/5 transition-colors group">
                            <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-muted group-hover:text-accent transition-colors shrink-0" />
                            <span className="text-[12px] font-bold text-foreground group-hover:text-accent transition-colors">{t(`links.${chave}`)}</span>
                        </Link>
                    ))}
                </div>
            </div>
    )
}
