import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { href } from '@/lib/i18n/routes'
import type { Locale } from '@/lib/i18n/config'
import { stripHtml } from '@/lib/utils'
import type { Ui } from './comum'
import { BlockHeader } from '@/components/blocks/BlockHeader'

type Producao = { id: number; slug: string; title: { rendered: string }; featured_image_url?: string | null }

interface Props {
    dramasInFood: Producao[]
    locale: Locale
    ui: Ui
}

/** Dramas que mencionam este prato. */
export function DramasDaComida({ dramasInFood, locale, ui }: Props) {
    return (
    <section className="mt-10 pt-8 border-t border-border">
        <BlockHeader size="sm" title={ui('inDramas')} />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {dramasInFood.map(prod => {
                const title = stripHtml(prod.title.rendered)
                const prodImg = prod.featured_image_url
                return (
                    <Link key={prod.id} href={href('production', { slug: prod.slug }, locale)}
                        className="group flex items-center gap-3 p-3 rounded-xl border border-border hover:border-accent transition-colors bg-surface/40">
                        {prodImg && (
                            <div className="relative w-12 h-12 shrink-0 rounded-lg overflow-hidden bg-surface">
                                <Image src={prodImg} alt={title} fill className="object-cover" sizes="48px" />
                            </div>
                        )}
                        <p className="text-[12px] font-semibold leading-tight group-hover:text-accent transition-colors line-clamp-2">
                            {title}
                        </p>
                    </Link>
                )
            })}
        </div>
    </section>
    )
}
