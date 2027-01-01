import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { stripHtml } from '@/lib/utils'
import { FOOD_CATEGORY_EMOJI } from '@/lib/wordpress/foods'
import type { WPFood } from '@/lib/wordpress/types'
import type { T } from './comum'

interface Props {
    food: WPFood
    rotuloCategoria: (c: string) => string
    naLoja: boolean
    t: T
}

export function CartaoDeComida({ food, rotuloCategoria, naLoja, t }: Props) {
    const name = stripHtml(food.title.rendered)
    const acf = food.acf ?? {}
    const img = food.featured_image_url
    const catLabel = acf.category ? rotuloCategoria(acf.category) : null
    const catEmoji = acf.category ? FOOD_CATEGORY_EMOJI[acf.category] : '🍽️'
    const spicy = acf.spicy_level ?? 0

    return (
                        <Link
                            key={food.id}
                            href={`/comidas/${food.slug}`}
                            className="group flex flex-col rounded-xl border border-border hover:border-accent transition-colors bg-background hover:bg-surface/60 overflow-hidden"
                        >
                            <div className="relative aspect-square overflow-hidden bg-surface">
                                {img ? (
                                    <Image
                                        src={img} alt={name} fill
                                        className="object-cover group-hover:scale-[1.05] transition-transform duration-500"
                                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <span className="text-[40px]">{catEmoji}</span>
                                    </div>
                                )}
                                {spicy > 0 && (
                                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-xs rounded-full px-1.5 py-0.5">
                                        <span className="text-[10px]">{'🌶️'.repeat(Math.min(spicy, 3))}</span>
                                    </div>
                                )}
                                {(acf.is_vegetarian || acf.is_vegan) && (
                                    <div className="absolute top-2 left-2 bg-green-600/80 backdrop-blur-xs rounded-full px-1.5 py-0.5">
                                        <span className="font-mono text-[10px] text-white font-bold">
                                            {acf.is_vegan ? 'VEGAN' : 'VEG'}
                                        </span>
                                    </div>
                                )}
                            </div>
                            <div className="p-3">
                                <p className="text-[13px] font-bold leading-tight group-hover:text-accent transition-colors line-clamp-2">
                                    {name}
                                </p>
                                {acf.name_korean && (
                                    <p className="text-[11px] text-muted mt-0.5">{acf.name_korean}</p>
                                )}
                                {catLabel && (
                                    <p className="font-mono text-[10px] text-muted/60 mt-1">{catLabel}</p>
                                )}
                                {naLoja && (
                                    <p className="font-mono text-[10px] font-semibold text-accent mt-1">{t('inStore')}</p>
                                )}
                            </div>
                        </Link>
    )
}

