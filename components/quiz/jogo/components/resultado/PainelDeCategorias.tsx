import { BookOpen, ArrowRight, BarChart3 } from 'lucide-react'
import Link from '@/components/i18n/LocalizedLink'
import { CATEGORY_META } from '../../lib/config'
import { SOMBRA, type PlacarPorCategoria, type T } from './comum'

interface Props {
    scoreByCategory: PlacarPorCategoria
    relatedContent: { href: string; label: string; category: string }[]
    color: string
    nomeCat: (c: string | undefined) => string
    t: T
}

export function PainelDeCategorias({ scoreByCategory, relatedContent, color, nomeCat, t }: Props) {
    return (
            <div className={`border-[3px] border-[#15102b] bg-surface p-6 dark:border-white/30 ${SOMBRA}`}>
                <p className="text-[10px] font-black uppercase tracking-[0.15em] text-muted mb-4 flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5" />{t('res.porCategoria')}
                </p>
                <div className="space-y-4">
                    {Object.entries(scoreByCategory).map(([cat, { correct, total }]) => {
                        const meta = CATEGORY_META[cat]
                        if (!meta) return null
                        const pctCat = correct / total
                        return (
                            <div key={cat}>
                                <div className="flex items-center justify-between mb-1.5">
                                    <div className="flex items-center gap-2">
                                        <meta.Icon className={`w-3.5 h-3.5 ${meta.color}`} />
                                        <span className={`text-xs font-bold ${meta.color}`}>{nomeCat(cat)}</span>
                                    </div>
                                    <span className="text-xs font-bold tabular-nums">{correct}/{total}</span>
                                </div>
                                <div className="h-1.5 bg-border">
                                    <div className="h-full transition-all duration-700" style={{ width: `${pctCat * 100}%`, background: color }} />
                                </div>
                            </div>
                        )
                    })}
                </div>
                {relatedContent.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-border">
                        <p className="text-[10px] font-black uppercase tracking-[0.15em] text-muted mb-3 flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5" />{t('res.saibaErrou')}
                        </p>
                        <div className="space-y-2">
                            {relatedContent.map((item, i) => {
                                const meta = CATEGORY_META[item.category ?? '']
                                return (
                                    <Link key={i} href={item.href}
                                        className="flex items-center gap-3 border border-border bg-background hover:border-accent/50 hover:bg-accent/5 transition-colors p-2.5 group">
                                        {meta && (
                                            <div className="w-8 h-8 shrink-0 flex items-center justify-center border border-border bg-surface">
                                                <meta.Icon className={`w-4 h-4 ${meta.color}`} />
                                            </div>
                                        )}
                                        <span className="text-[12px] font-semibold text-foreground group-hover:text-accent transition-colors line-clamp-2 leading-snug flex-1">
                                            {item.label}
                                        </span>
                                        <ArrowRight className="w-3.5 h-3.5 shrink-0 text-muted group-hover:text-accent transition-colors" />
                                    </Link>
                                )
                            })}
                        </div>
                    </div>
                )}
            </div>
    )
}
