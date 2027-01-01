import type { WPPost } from '@/lib/wordpress/types'
import type { Locale } from '@/lib/i18n/config'
import { BlogDestaque } from '@/components/blog/BlogDestaque'
import { BlogHeroCompacto } from '@/components/blog/BlogHeroCompacto'
import { BlogEmAlta } from '@/components/blog/BlogEmAlta'
import type { MapaDeCategorias, T } from './comum'

interface Props {
    hero: WPPost
    destaques: WPPost[]
    emAlta: WPPost[]
    ultimas: WPPost[]
    categoryMap: MapaDeCategorias
    locale: Locale
    t: T
}

export function HeroDoBlog({ hero, destaques, emAlta, ultimas, categoryMap, locale, t }: Props) {
    return (
        <div className={`grid items-start gap-6 lg:gap-8 ${emAlta.length + ultimas.length > 0 ? 'md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]' : ''}`}>
            {destaques.length > 1
                ? <BlogDestaque candidatos={destaques.map((p, i) => ({
                    slug: p.slug,
                    categoria: categoryMap[p.categories?.[0]]?.slug ?? null,
                    node: <BlogHeroCompacto post={p} categoryMap={categoryMap} priority={i === 0} locale={locale} textos={{ cover: t('cover'), featured: t('featured') }} />,
                }))} />
                : <BlogHeroCompacto post={hero} categoryMap={categoryMap} priority locale={locale} textos={{ cover: t('cover'), featured: t('featured') }} />}
            <BlogEmAlta posts={emAlta} ultimas={ultimas} locale={locale} textos={{ latest: t('latest'), trending: t('trending'), both: t('latestAndTrending'), tempo: { now: t('now'), minutesAgo: t('minutesAgo'), hoursAgo: t('hoursAgo'), yesterday: t('yesterday') } }} />
        </div>
    )
}
