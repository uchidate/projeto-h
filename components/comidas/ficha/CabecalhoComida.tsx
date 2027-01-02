import { HtmlDoWordPress } from '@/components/ui/HtmlDoWordPress'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { href } from '@/lib/i18n/routes'
import type { Locale } from '@/lib/i18n/config'
import { KOREA_REGIONS } from '@/lib/wordpress/foods'
import type { AcfComida, Ui } from './comum'

interface Props {
    name: string
    img: { src: string } | null | undefined
    imageCredit: string
    catEmoji: string
    catLabel: string | null | undefined
    spicy: number
    acf: AcfComida
    excerpt: string | undefined
    locale: Locale
    ui: Ui
}

export function CabecalhoComida({ name, img, imageCredit, catEmoji, catLabel, spicy, acf, excerpt, locale, ui }: Props) {
    return (
        <div className="border-b border-border/40">
            <div className="page-wrap py-6 sm:py-10">
                <div className="flex flex-col sm:flex-row gap-6 sm:gap-10">
                    {/* Imagem */}
                    <div className="w-full sm:w-64 shrink-0">
                        <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-surface border border-border">
                            {img ? (
                                <Image src={img.src} alt={name} fill className="object-cover" sizes="(max-width: 640px) 100vw, 256px" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <span className="text-[80px]">{catEmoji}</span>
                                </div>
                            )}
                        </div>
                        {img && imageCredit && (
                            <p className="font-mono text-[10px] text-muted/60 mt-1.5 leading-snug">{imageCredit}</p>
                        )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                        {catLabel && (
                            <p className="font-mono text-[11px] text-muted uppercase tracking-[0.06em] mb-2">
                                {catEmoji} {catLabel}
                            </p>
                        )}
                        <h1 className="text-[32px] sm:text-[44px] font-black tracking-[-0.03em] leading-none">
                            {name}
                        </h1>
                        {acf.name_korean && (
                            <p className="text-[20px] text-muted mt-1">{acf.name_korean}</p>
                        )}
                        {acf.name_romanized && acf.name_romanized !== name && (
                            <p className="font-mono text-[13px] text-muted/70 mt-0.5 italic">{acf.name_romanized}</p>
                        )}

                        {excerpt && (
                            <HtmlDoWordPress className="text-[15px] leading-relaxed text-foreground/80 mt-4 max-w-xl"
                                html={excerpt} />
                        )}

                        {/* Badges rápidos */}
                        <div className="flex flex-wrap gap-2 mt-5">
                            {spicy >= 0 && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-surface font-mono text-[11px]">
                                    {spicy === 0 ? '✅' : '🌶️'.repeat(Math.min(spicy, 3))}
                                    <span className="text-muted">{ui(`spicy${Math.min(spicy, 5)}` as 'spicy2')}</span>
                                </span>
                            )}
                            {acf.is_vegan && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-green-600/40 bg-green-600/10 font-mono text-[11px] text-green-600">
                                    🌱 {ui('vegan')}
                                </span>
                            )}
                            {!acf.is_vegan && acf.is_vegetarian && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-green-600/40 bg-green-600/10 font-mono text-[11px] text-green-600">
                                    🥦 {ui('vegetarian')}
                                </span>
                            )}
                            {acf.price_range && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-surface font-mono text-[11px] text-muted">
                                    {acf.price_range}
                                </span>
                            )}
                            {acf.region && (
                                (KOREA_REGIONS as readonly string[]).includes(acf.region) ? (
                                    <Link
                                        href={`${href('foods', undefined, locale)}?region=${acf.region}`}
                                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-surface font-mono text-[11px] text-muted hover:text-foreground hover:border-border-strong transition-colors"
                                    >
                                        📍 {acf.region}
                                    </Link>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-surface font-mono text-[11px] text-muted">
                                        📍 {acf.region}
                                    </span>
                                )
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
