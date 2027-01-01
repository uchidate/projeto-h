import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { BrandDot } from '@/components/ui/BrandDot'
import { getWPImage, getWPTerms, stripHtml } from '@/lib/utils'
import type { WPPost } from '@/lib/wordpress/types'

/** Fechamento clássico do artigo (metade dos posts, por id): três matérias relacionadas em grade. O outro braço do experimento é o BlogContinuar. */
export function LeiaTambem({ posts, categoriaSlug }: { posts: WPPost[]; categoriaSlug?: string }) {
    return (
        <div data-bloco="artigo-leia-tambem" className="mt-10 border-t border-border pt-8 pb-8">
            <div className="mb-5 flex items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <div className="min-w-0">
                    <p className="mb-1 font-mono text-[10px] font-black uppercase tracking-[0.16em] text-accent">Continue lendo</p>
                    <h2 className="min-w-0 wrap-anywhere font-serif text-[clamp(1.6rem,3vw,2.15rem)] font-semibold leading-none tracking-[-0.035em] text-foreground">Leia também<BrandDot /></h2>
                </div>
                <Link href={categoriaSlug ? `/blog?category=${categoriaSlug}` : '/blog'} className="shrink-0 whitespace-nowrap font-mono text-[10px] font-black uppercase tracking-[0.12em] text-accent transition-colors hover:text-accent-strong">Ver mais →</Link>
            </div>
            <div className="grid grid-cols-1 border-t border-border px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
                {posts.map((rp, index) => {
                    const rpImg = getWPImage(rp._embedded, rp.featured_image_url)
                    const rpTitle = stripHtml(rp.title.rendered)
                    const rpExcerpt = stripHtml(rp.excerpt?.rendered ?? '').slice(0, 100)
                    const rpCats = getWPTerms(rp._embedded, 'category')
                    const rpCat = rpCats[0]
                    return (
                        <Link key={rp.id} href={`/blog/${rp.slug}`}
                            className="group grid min-w-0 grid-cols-[136px_minmax(0,1fr)] gap-4 border-b border-border py-4 sm:grid-cols-[176px_minmax(0,1fr)] lg:grid-cols-1 lg:px-5 lg:py-5 lg:first:pl-0 lg:last:pr-0 lg:not-last:border-r">
                            <div className="relative aspect-video w-full self-start overflow-hidden bg-surface">
                                {rpImg ? (
                                    <Image src={rpImg.src} alt={rpImg.alt || rpTitle} fill
                                        className="object-cover"
                                        sizes="(max-width: 640px) 136px, (max-width: 1024px) 176px, 28vw" />
                                ) : (
                                    <div className="flex h-full w-full items-end border border-border bg-surface p-3" aria-hidden="true">
                                        <span className="font-serif text-3xl leading-none text-muted/50">{String(index + 1).padStart(2, '0')}</span>
                                    </div>
                                )}
                            </div>
                            <div className="min-w-0 self-center lg:self-start">
                                {rpCat && (
                                    <span className="mb-1.5 block font-mono text-[10px] font-black uppercase tracking-[0.14em] text-accent">
                                        {rpCat.name}
                                    </span>
                                )}
                                <span className="line-clamp-3 block text-[15px] font-bold leading-tight text-foreground transition-colors group-hover:text-accent sm:text-[16px]">
                                    {rpTitle}
                                </span>
                                {rpExcerpt && (
                                    <span className="mt-1.5 hidden text-[12px] leading-relaxed text-muted sm:line-clamp-2">
                                        {rpExcerpt}
                                    </span>
                                )}
                            </div>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}
