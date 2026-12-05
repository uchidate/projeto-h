import { ContentStateButton } from '@/components/features/ContentStateButton'
import { ReadingBar } from '@/components/ui/ReadingBar'
import { GuiaNaBarra } from '@/components/blog/GuiaNaBarra'
import type { Titulo } from '@/components/blog/guiaDeLeitura'

interface Props {
    title?: string
    catName?: string
    catSlug?: string
    catColor?: string
    mins?: number
    postUrl?: string
    postId?: number
    headings?: Titulo[]
}

export function BlogReadingProgress({ title, catName, catSlug, catColor, postUrl, postId, headings = [], mins }: Props) {
    const isRich = !!(title && postUrl)

    if (!isRich) return null

    return (
        <ReadingBar
            backHref="/blog"
            backLabel="Notícias"
            tagLabel={catName}
            tagHref={catSlug ? `/blog?category=${catSlug}` : '/blog'}
            tagColor={catColor}
            title={title!}
            pageUrl={postUrl!}
            guiaCelular={headings.length > 2 ? <GuiaNaBarra headings={headings} minutos={mins} titulo={title!} /> : undefined}
            actions={postId ? (
                <div className="hidden sm:block">
                    <ContentStateButton objectId={postId} objectType="post" state="saved" label="Salvar" activeLabel="Salvo" />
                </div>
            ) : undefined}
        />
    )
}
