import Link from '@/components/i18n/LocalizedLink'
import type { Locale } from '@/lib/i18n/config'
import { BlogGuiaCard } from '@/components/blog/BlogGuiaCard'
import type { T } from './comum'

type Artigos = { posts: React.ComponentProps<typeof BlogGuiaCard>['post'][]; categoryMap: React.ComponentProps<typeof BlogGuiaCard>['categoryMap'] }

interface Props {
    artigos: Artigos
    locale: Locale
    t: T
}

/** Guias e artigos do tema: quem chega pelo catálogo encontra também a leitura e a loja. */
export function ArtigosDoTema({ artigos, locale, t }: Props) {
    return (
            <section data-bloco="comidas-artigos" className="border-b border-border/40">
                <div className="page-wrap py-8">
                    <div className="mb-4 flex items-baseline gap-3">
                        <h2 className="font-serif text-[24px] font-semibold leading-tight sm:text-[28px]">{t('articlesTitle')}</h2>
                        <Link href="/blog?category=comida" className="ml-auto shrink-0 font-mono text-[11px] text-muted transition-colors hover:text-accent">{t('articlesAll')}</Link>
                    </div>
                    <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {artigos.posts.map(p => <BlogGuiaCard key={p.id} post={p} categoryMap={artigos.categoryMap} locale={locale} />)}
                    </div>
                </div>
            </section>
    )
}

