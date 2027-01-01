import { urlPublica } from '@/lib/i18n/url-publica'
import { JsonLd } from '@/components/seo/JsonLd'
import { SITE_URL, SITE_NAME, buildOgImageUrl } from '@/lib/constants/site'
import { buildArticleSchema, buildVideoSchema, extractYoutubeIds } from '@/lib/seo/jsonld'
import { dataComFuso } from '@/lib/blog/tempoRelativo'
import { metaDescription } from '@/lib/seo/metaDescription'
import { stripHtml } from '@/lib/utils'
import type { getWPImage } from '@/lib/utils'
import type { WPPost } from '@/lib/wordpress/types'

interface Props {
    post: WPPost
    title: string
    summary: string
    postUrl: string
    coluna: boolean
    isNewsPost: boolean
    image: ReturnType<typeof getWPImage>
    articleSection: string | undefined
    tags: { name: string }[]
}

/** JSON-LD do artigo e dos vídeos do YouTube que o texto traz. */
export function DadosEstruturadosDoPost({ post, title, summary, postUrl, coluna, isNewsPost, image, articleSection, tags }: Props) {
    return (
        <>
            <JsonLd
                data={buildArticleSchema({
                    type: coluna ? 'OpinionNewsArticle' : isNewsPost ? 'NewsArticle' : 'BlogPosting',
                    headline: title,
                    description: metaDescription(summary),
                    url: postUrl,
                    datePublished: dataComFuso(post.date),
                    dateModified: dataComFuso(post.modified),
                    image: image?.src
                        ? [image.src, buildOgImageUrl({ title, subtitle: metaDescription(summary), image: image.src, type: 'post' })]
                        : undefined,
                    // A assinatura é nome editorial: para o buscador, o autor é o site.
                    author: { type: 'Organization', name: SITE_NAME, url: urlPublica('/about') },
                    publisher: { name: SITE_NAME, url: SITE_URL },
                    articleSection,
                    keywords: tags.map(t => t.name),
                    wordCount: stripHtml(post.content.rendered).split(/\s+/).filter(Boolean).length,
                })}
            />
            {extractYoutubeIds(post.content.rendered).slice(0, 3).map(id => (
                <JsonLd
                    key={id}
                    data={buildVideoSchema({
                        id,
                        name: title,
                        description: metaDescription(summary),
                        uploadDate: dataComFuso(post.date),
                    })}
                />
            ))}
        </>
    )
}
