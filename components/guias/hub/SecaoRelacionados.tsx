import type { Hub } from './modelo'
import Link from '@/components/i18n/LocalizedLink'
import { SectionTitleBar } from '@/components/ui/SectionTitleBar'

/** Seção do guia: Relacionados. */
export function SecaoRelacionados({ f }: { f: Hub }) {
    const { page, relatedHubs } = f
    return (
        <>
        {relatedHubs.length > 0 && page === 1 && (
            <section className="order-2">
                <SectionTitleBar eyebrow="Continue explorando" title="Guias relacionados" href="/guias" linkText="ver todos →" />
                <ul className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
                    {relatedHubs.map(related => (
                        <li key={related.slug}>
                            <Link href={`/guias/${related.slug}`}
                                className="flex flex-col gap-1 bg-background p-4 h-full transition-colors hover:bg-surface group">
                                <span className="text-[13px] font-black text-foreground group-hover:text-accent transition-colors leading-snug">
                                    {related.shortTitle}
                                </span>
                                <p className="text-[11px] line-clamp-2 leading-5 text-muted">{related.description}</p>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>
        )}
        </>
    )
}
