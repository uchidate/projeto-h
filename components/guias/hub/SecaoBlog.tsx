import type { Hub } from './modelo'
import { HtmlDoWordPress } from '@/components/ui/HtmlDoWordPress'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { SectionTitleBar } from '@/components/ui/SectionTitleBar'
import { stripHtml } from '@/lib/utils'

/** Seção do guia: Blog. */
export function SecaoBlog({ f }: { f: Hub }) {
    const { blogPosts, page } = f
    return (
        <>
        {blogPosts.length > 0 && page === 1 && (
            <section className="order-2">
                <SectionTitleBar eyebrow="Do blog" title="Artigos relacionados" href="/blog" linkText="ver todos →" />
                <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
                    {blogPosts.map(post => {
                        const img = post.featured_image_url ?? null
                        const excerpt = stripHtml(post.excerpt?.rendered ?? '')
                        return (
                            <Link key={post.id} href={`/blog/${post.slug}`}
                                className="group bg-background transition-colors hover:bg-surface">
                                {img && (
                                    <div className="relative aspect-video overflow-hidden">
                                        { }
                                        <Image src={img} alt={post.title.rendered} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                                    </div>
                                )}
                                <div className="p-4">
                                    <HtmlDoWordPress tag="h3" className="text-[13px] font-black leading-snug text-foreground line-clamp-2 group-hover:text-accent transition-colors"
                                        html={post.title.rendered} />
                                    {excerpt && <p className="mt-1.5 text-[12px] leading-5 text-muted line-clamp-2">{excerpt}</p>}
                                </div>
                            </Link>
                        )
                    })}
                </div>
            </section>
        )}
        </>
    )
}
