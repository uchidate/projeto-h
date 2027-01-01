import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { href } from '@/lib/i18n/routes'
import type { Locale } from '@/lib/i18n/config'
import { stripHtml } from '@/lib/utils'
import { FOOD_CATEGORY_EMOJI } from '@/lib/wordpress/foods'
import type { WPFood } from '@/lib/wordpress/types'
import type { Ui } from './comum'
import { BlockHeader } from '@/components/blocks/BlockHeader'

interface Props {
    relatedFoods: WPFood[]
    loja: boolean
    naLojaMatcher: (termos: (string | undefined)[]) => boolean
    locale: Locale
    ui: Ui
}

export function ComidasRelacionadas({ relatedFoods, loja, naLojaMatcher, locale, ui }: Props) {
    return (
        <>
            <BlockHeader size="sm" title={ui('related')} />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {relatedFoods.map(f => {
                    const fname = stripHtml(f.title.rendered)
                    const fImg = f.featured_image_url
                    const fCatEmoji = f.acf?.category ? FOOD_CATEGORY_EMOJI[f.acf.category] : '🍽️'
                    return (
                        <Link key={f.id} href={href('food', { slug: f.slug }, locale)}
                            className="group flex flex-col rounded-xl border border-border hover:border-accent transition-colors overflow-hidden">
                            <div className="relative aspect-square bg-surface overflow-hidden">
                                {fImg ? (
                                    <Image src={fImg} alt={fname} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="(max-width: 640px) 50vw, 16vw" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <span className="text-[32px]">{fCatEmoji}</span>
                                    </div>
                                )}
                            </div>
                            <div className="p-2.5">
                                <p className="text-[12px] font-bold leading-tight group-hover:text-accent transition-colors line-clamp-2">{fname}</p>
                                {f.acf?.name_korean && (
                                    <p className="text-[10px] text-muted mt-0.5">{f.acf.name_korean}</p>
                                )}
                                {loja && naLojaMatcher([fname, ...(f.acf?.main_ingredients ?? [])]) && (
                                    <p className="font-mono text-[10px] font-semibold text-accent mt-0.5">🛍️ {ui('inStore')}</p>
                                )}
                            </div>
                        </Link>
                    )
                })}
            </div>
            <div className="mt-6">
                <Link href={href('foods', undefined, locale)} className="font-mono text-[12px] font-semibold text-muted hover:text-foreground transition-colors">
                    {ui('seeAll')}
                </Link>
            </div>
        </>
    )
}
