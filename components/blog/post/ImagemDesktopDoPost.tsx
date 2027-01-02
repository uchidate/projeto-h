import { HtmlDoWordPress } from '@/components/ui/HtmlDoWordPress'
import Image from 'next/image'
import { toRgba } from '@/lib/agencies/presentation'
import type { getWPImage } from '@/lib/utils'

interface Props {
    image: NonNullable<ReturnType<typeof getWPImage>>
    title: string
    primaryGroupColor: string | null
    creditoCapaHtml?: string
}

/** A capa no computador, entre a autoria e o texto, com o crédito quando há. */
export function ImagemDesktopDoPost({ image, title, primaryGroupColor, creditoCapaHtml }: Props) {
    return (
        <>
                            {(
                                <figure
                                    className={`oc-hero-media hidden lg:block relative w-full overflow-hidden bg-surface aspect-video ${creditoCapaHtml ? 'mb-2' : 'mb-10'}`}
                                    style={primaryGroupColor ? { boxShadow: `0 32px 64px -28px ${toRgba(primaryGroupColor, 0.5)}` } : undefined}
                                >
                                    <Image src={image.src} alt={image.alt || title} fill priority
                                        sizes="(max-width: 1280px) 100vw, calc(100vw - 360px)"
                                        className="object-cover" />
                                </figure>
                            )}
                            {image && creditoCapaHtml && (
                                <HtmlDoWordPress tag="p" className="hidden lg:block -mt-8 mb-8 text-[11px] leading-snug text-muted [&_a]:underline" html={creditoCapaHtml} />
                            )}
        </>
    )
}
