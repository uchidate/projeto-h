import { Tag } from 'lucide-react'
import Link from '@/components/i18n/LocalizedLink'
import { catStyleTema as catStyle } from '@/lib/blog/catStyle'

/** Fim do artigo: as tags como atalhos para a listagem do blog. Sem tag, não desenha nada. */
export function TemasDoArtigo({ tags }: { tags: Array<{ id: number; name: string; slug: string }> }) {
    if (tags.length === 0) return null
    return (
        <div className="mt-10 pt-8 border-t border-border">
            <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted mb-3">Explorar por tema</p>
            <div className="flex flex-wrap gap-2">
                {tags.map(tag => {
                    const ts = catStyle(tag.slug)
                    return (
                        <Link key={tag.id} href={`/blog?tag=${tag.slug}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] transition-opacity hover:opacity-80"
                            style={{ color: ts.color, backgroundColor: ts.bg }}>
                            <Tag size={9} />
                            {tag.name}
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}
