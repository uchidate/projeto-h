import Link from '@/components/i18n/LocalizedLink'
import { FOOD_CATEGORY_EMOJI } from '@/lib/wordpress/foods'
import { buildComidasPath, CURATED_COLLECTIONS, VALID_CATEGORIES, type ComidasParams, type T } from './comum'

interface Props {
    sp: ComidasParams
    category: string | undefined
    activeCollection: (typeof CURATED_COLLECTIONS)[number] | undefined
    rotuloCategoria: (c: string) => string
    t: T
}

export function FiltrosDeComida({ sp, category, activeCollection, rotuloCategoria, t }: Props) {
    return (
        <>
        {/* Filtros por categoria */}
        <div className="border-b border-border/40 bg-surface/30">
            <div className="page-wrap py-3 flex flex-wrap gap-2">
                <Link
                    href={buildComidasPath({ ...sp, category: undefined })}
                    scroll={false}
                    className={`inline-flex min-h-10 items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[11px] font-semibold transition-colors border ${
                        !category
                            ? 'bg-accent-a11y text-white border-accent-a11y'
                            : 'border-border text-muted hover:text-foreground hover:border-border-strong'
                    }`}
                >
                    {t('all')}
                </Link>
                {VALID_CATEGORIES.map(cat => (
                    <Link
                        key={cat}
                        href={buildComidasPath({ ...sp, category: cat, page: undefined })}
                        scroll={false}
                        className={`inline-flex min-h-10 items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[11px] font-semibold transition-colors border ${
                            category === cat
                                ? 'bg-accent-a11y text-white border-accent-a11y'
                                : 'border-border text-muted hover:text-foreground hover:border-border-strong'
                        }`}
                    >
                        <span>{FOOD_CATEGORY_EMOJI[cat]}</span>
                        {rotuloCategoria(cat)}
                    </Link>
                ))}
            </div>
        </div>

        {/* Coleções curadas */}
        <div className="border-b border-border/40">
            <div className="page-wrap py-3 flex flex-wrap gap-2">
                {CURATED_COLLECTIONS.map(col => {
                    const isActive = col === activeCollection
                    return (
                        <Link
                            key={col.id}
                            href={buildComidasPath(col.params)}
                            scroll={false}
                            className={`inline-flex min-h-10 items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[11px] font-semibold transition-colors border ${
                                isActive
                                    ? 'bg-accent-a11y text-white border-accent-a11y'
                                    : 'border-border text-muted hover:text-foreground hover:border-border-strong'
                            }`}
                        >
                            <span>{col.emoji}</span>
                            {t(`curated.${col.id}`)}
                        </Link>
                    )
                })}
            </div>
        </div>
        </>
    )
}

