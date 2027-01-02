import { useTranslations } from 'next-intl'
import type { WPPost } from '@/lib/wordpress/types'
import { ArtigosEmCartoes } from '@/components/blocks/ArtigosEmCartoes'

interface Props {
    title: string
    posts: WPPost[]
    categoryMap?: Record<number, { name: string; slug: string }>
}

/** Adaptador: matérias sobre a produção, no bloco `ArtigosEmCartoes`. */
export function ProductionBlogGrid({ title, posts, categoryMap }: Props) {
    const t = useTranslations('profile.ui')
    return (
        <ArtigosEmCartoes
            termoDeBusca={title}
            titulo={t('articles')}
            rotuloVerMais={t('seeMore')}
            posts={posts}
            categoryMap={categoryMap}
        />
    )
}
