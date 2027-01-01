import Link from '@/components/i18n/LocalizedLink'
import type { useTranslations } from 'next-intl'
import type { ArchiveHub } from '@/lib/guias/types'

export function GuiasRelacionados({ relatedHubs, t }: { relatedHubs: ArchiveHub[]; t: ReturnType<typeof useTranslations<'profile'>> }) {
    return (
        <div className="page-wrap py-8 border-t border-border/40">
            <div className="mb-4">
                <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">{t('explore')}</p>
                <h2 className="text-[18px] font-black tracking-[-0.03em]">{t('relatedGuides')}</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {relatedHubs.map(hub => (
                    <Link key={hub.slug} href={`/guias/${hub.slug}`}
                        className="touch-target border border-border bg-surface p-4 transition-colors hover:border-accent/60 hover:bg-accent/5">
                        <h3 className="text-[15px] font-black leading-snug text-foreground">{hub.shortTitle}</h3>
                        <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-muted">{hub.description}</p>
                    </Link>
                ))}
            </div>
        </div>
    )
}
