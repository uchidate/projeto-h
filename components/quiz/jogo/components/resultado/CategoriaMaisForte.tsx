import { ArrowRight } from 'lucide-react'
import Link from '@/components/i18n/LocalizedLink'
import { CATEGORY_META } from '../../lib/config'
import type { PlacarPorCategoria, T } from './comum'

interface Props {
    strongestCat: string
    scoreByCategory: PlacarPorCategoria
    nomeCat: (c: string | undefined) => string
    strongExploreHref: string
    strongExploreLabel: string
    t: T
}

export function CategoriaMaisForte({ strongestCat, scoreByCategory, nomeCat, strongExploreHref, strongExploreLabel, t }: Props) {
    return (
            <div className="border-t border-border pt-8 mb-6">
                <div className="flex items-center justify-between mb-1">
                    <p className="text-[10px] font-black uppercase tracking-[0.15em] text-muted">
                        {t('res.mandaEm')}{' '}
                        <span className={CATEGORY_META[strongestCat]?.color}>{nomeCat(strongestCat)}</span>
                    </p>
                    <span className="font-mono text-[10px] text-green-400 font-black">
                        {t('res.certas', { c: scoreByCategory[strongestCat]?.correct ?? 0, t: scoreByCategory[strongestCat]?.total ?? 0 })}
                    </span>
                </div>
                <p className="text-[12px] text-muted mb-4">{t('res.vaiFundo')}</p>
                <Link href={strongExploreHref}
                    className="flex items-center gap-3 border border-green-500/30 bg-green-500/5 px-4 py-3 hover:border-green-500/60 transition-colors group">
                    {(() => { const meta = CATEGORY_META[strongestCat]; return meta ? <meta.Icon className={`w-4 h-4 ${meta.color} shrink-0`} /> : null })()}
                    <span className="text-[13px] font-black text-foreground group-hover:text-green-400 transition-colors flex-1">{strongExploreLabel}</span>
                    <ArrowRight className="w-4 h-4 text-muted group-hover:text-green-400 group-hover:translate-x-0.5 transition-all" />
                </Link>
            </div>
    )
}
