import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { href } from '@/lib/i18n/routes'
import type { Locale } from '@/lib/i18n/config'
import { stripHtml } from '@/lib/utils'
import { emojiDoSetor } from '@/lib/wordpress/companies'
import type { WPCompany } from '@/lib/wordpress/types'
import type { Ui } from './comum'

interface Props {
    relatedCompanies: WPCompany[]
    setoresRelacionados: Record<number, string | null>
    naLojaMatcher: (termos: string[]) => boolean
    soPt: boolean
    locale: Locale
    ui: Ui
}

export function EmpresasRelacionadas({ relatedCompanies, setoresRelacionados, naLojaMatcher, soPt, locale, ui }: Props) {
    return (
        <>
            <h2 className="text-[18px] font-black tracking-tight mb-5">{ui('related')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {relatedCompanies.map(c => {
                    const cname = stripHtml(c.title.rendered)
                    const cImg = c.featured_image_url
                    const cEmoji = emojiDoSetor(c.acf?.industry)
                    return (
                        <Link key={c.id} href={href('company', { slug: c.slug }, locale)}
                            className="group flex items-center gap-3 p-3 rounded-xl border border-border hover:border-accent transition-colors">
                            <div className="relative w-10 h-10 shrink-0 rounded-lg overflow-hidden bg-surface border border-border flex items-center justify-center">
                                {cImg ? (
                                    <Image src={cImg} alt={cname} fill className="object-contain p-1" sizes="40px" />
                                ) : (
                                    <span className="text-[18px]">{cEmoji}</span>
                                )}
                            </div>
                            <div>
                                <p className="text-[13px] font-bold group-hover:text-accent transition-colors line-clamp-1">{cname}</p>
                                {setoresRelacionados[c.id] && (
                                    <p className="font-mono text-[10px] text-muted">{setoresRelacionados[c.id]}</p>
                                )}
                                {soPt && naLojaMatcher([cname, ...(c.acf?.global_brands ?? [])]) && (
                                    <p className="font-mono text-[10px] font-semibold text-accent">🛍️ {ui('inStore')}</p>
                                )}
                            </div>
                        </Link>
                    )
                })}
            </div>
            <div className="mt-6">
                <Link href={href('companies', undefined, locale)} className="font-mono text-[12px] font-semibold text-muted hover:text-foreground transition-colors">
                    {ui('seeAll')}
                </Link>
            </div>
        </>
    )
}
