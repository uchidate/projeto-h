import type { Hub } from './modelo'
import Link from '@/components/i18n/LocalizedLink'

/** Seção do guia: Buscas. */
export function SecaoBuscas({ f }: { f: Hub }) {
    const { hub, page } = f
    return (
        <>
        {hub.relatedSearches && hub.relatedSearches.length > 0 && page === 1 && (
            <nav className="order-1 border border-border bg-surface/40 p-4" aria-label="Buscas relacionadas">
                <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted mb-3">Buscas relacionadas</p>
                <div className="flex flex-wrap gap-2">
                    {hub.relatedSearches.map(item => (
                        <Link
                            key={`${item.href}-${item.label}`}
                            href={item.href}
                            className="rounded-full border border-border bg-background px-3 py-1.5 text-[12px] font-semibold text-muted transition-colors hover:border-foreground hover:text-foreground"
                        >
                            {item.label}
                        </Link>
                    ))}
                </div>
            </nav>
        )}
        </>
    )
}
