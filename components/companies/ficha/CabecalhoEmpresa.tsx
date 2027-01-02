import { HtmlDoWordPress } from '@/components/ui/HtmlDoWordPress'
import { LinkExterno } from '@/components/ui/LinkExterno'
import Image from 'next/image'
import { Globe, AtSign } from 'lucide-react'
import type { AcfEmpresa, Ui } from './comum'

interface Props {
    name: string
    img: { src: string } | null | undefined
    indEmoji: string
    indLabel: string | null | undefined
    acf: AcfEmpresa
    excerpt: string | undefined
    ui: Ui
}

export function CabecalhoEmpresa({ name, img, indEmoji, indLabel, acf, excerpt, ui }: Props) {
    return (
        <div className="border-b border-border/40">
            <div className="page-wrap py-6 sm:py-10">
                <div className="flex flex-col sm:flex-row gap-6 sm:gap-10">
                    {/* Logo */}
                    <div className="relative w-28 h-28 sm:w-36 sm:h-36 shrink-0 rounded-2xl overflow-hidden bg-surface border border-border flex items-center justify-center">
                        {img ? (
                            <Image src={img.src} alt={name} fill className="object-contain p-3" sizes="144px" />
                        ) : (
                            <span className="text-[56px]">{indEmoji}</span>
                        )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                        {indLabel && (
                            <p className="font-mono text-[11px] text-muted uppercase tracking-[0.06em] mb-2">
                                {indEmoji} {indLabel}
                                {acf.is_chaebol && <span className="ml-2 text-accent">· {ui('chaebol')}</span>}
                            </p>
                        )}
                        <h1 className="text-[32px] sm:text-[44px] font-black tracking-[-0.03em] leading-none">{name}</h1>
                        {acf.name_korean && <p className="text-[20px] text-muted mt-1">{acf.name_korean}</p>}
                        {acf.name_romanized && acf.name_romanized !== name && (
                            <p className="font-mono text-[13px] text-muted/70 mt-0.5">{acf.name_romanized}</p>
                        )}
                        {excerpt && (
                            <HtmlDoWordPress className="text-[15px] leading-relaxed text-foreground/80 mt-4 max-w-xl"
                                html={excerpt} />
                        )}

                        {/* Stats rápidos */}
                        <div className="flex flex-wrap gap-3 mt-5">
                            {acf.headquarters && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-surface font-mono text-[11px]">
                                    <span className="text-muted">📍 {acf.headquarters}</span>
                                </span>
                            )}
                            {acf.stock_ticker && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-surface font-mono text-[11px] text-muted">
                                    {acf.stock_ticker}
                                </span>
                            )}
                            {acf.website && (
                                <LinkExterno href={acf.website}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-surface font-mono text-[11px] text-accent hover:border-accent transition-colors">
                                    <Globe size={12} /> {ui('officialSite')}
                                </LinkExterno>
                            )}
                            {acf.instagram && (
                                <LinkExterno href={acf.instagram}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-surface font-mono text-[11px] text-accent hover:border-accent transition-colors">
                                    <AtSign size={12} /> Instagram
                                </LinkExterno>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
