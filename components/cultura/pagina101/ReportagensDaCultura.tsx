import Image from 'next/image'
import type { getTranslations } from 'next-intl/server'
import Link from '@/components/i18n/LocalizedLink'
import { getWPImage, stripHtml } from '@/lib/utils'
import { dataRelativa } from '@/lib/home/data-relativa'
import { slugPublicoDoPost } from '@/lib/blog/translations'
import type { WPPost } from '@/lib/wordpress/types'
import type { Locale } from '@/lib/i18n/config'
import { COR_CULTURA, MONO } from './comum'

type T = Awaited<ReturnType<typeof getTranslations<'entity.cultura101'>>>

/** Reportagens recentes da categoria cultura. */
export function ReportagensDaCultura({ t, reportagens, locale }: { t: T; reportagens: WPPost[]; locale: Locale }) {
    return (
            <div className="border-t border-border pt-5">
                <p className={`mb-3 text-[10px] ${MONO}`} style={{ color: COR_CULTURA }}>{t('reports')}</p>
                <ul className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
                    {reportagens.map(post => {
                        const imagem = getWPImage(post._embedded, post.featured_image_url)
                        return (
                            <li key={post.id}>
                                <Link href={`/blog/${slugPublicoDoPost(post.translations, post.slug)}`} className="group block">
                                    <span className="relative block aspect-video overflow-hidden bg-surface">
                                        {imagem && <Image src={imagem.src} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover transition-transform group-hover:scale-[1.03]" />}
                                    </span>
                                    <span className="mt-2 line-clamp-3 block font-serif text-[17px] font-medium leading-snug text-foreground group-hover:text-accent">{stripHtml(post.title.rendered)}</span>
                                    <span className={`mt-1 block text-[10px] text-muted ${MONO}`}>{dataRelativa(post.date, locale)}</span>
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            </div>
    )
}
