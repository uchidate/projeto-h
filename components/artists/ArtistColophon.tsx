import { LinkExterno } from '@/components/ui/LinkExterno'
import { intlLocale } from '@/lib/i18n/format'
import { useLocale, useTranslations } from 'next-intl'
import type { WPArtist } from '@/lib/wordpress/types'
import { formatDatePt } from '@/lib/utils'

/** Colofão — convenção de impresso que fecha a peça declarando como ela foi
 *  apurada. Só dado real: data de revisão do post e as fontes efetivamente
 *  citadas nos capítulos e métricas. Nada é estimado nem arredondado para
 *  parecer maior; sem fonte citada, o bloco não afirma nada sobre apuração. */
export function ArtistColophon({ artist, name, accent }: { artist: WPArtist; name: string; accent: string }) {
    const t = useTranslations('profile.ui')
    const locale = useLocale()
    const acf = artist.acf ?? {}

    // Só http(s): o campo vem do CMS e vira href.
    const references = (acf.references ?? []).filter(ref => /^https?:\/\//.test(ref.url ?? ''))
    const cited = [
        ...(acf.story_chapters ?? []).map(chapter => chapter.source_url),
        ...(acf.key_metrics ?? []).map(metric => metric.source_url),
    ].filter((url): url is string => Boolean(url))
    const sourceUrls = [...cited, ...references.map(ref => ref.url).filter(url => !cited.includes(url))]

    const outlets = new Set<string>()
    for (const url of sourceUrls) {
        try {
            outlets.add(new URL(url).hostname.replace(/^www\./, ''))
        } catch {
            // URL malformada no CMS não deve derrubar a página nem inflar a contagem
        }
    }

    const revisedAt = artist.modified ? formatDatePt(artist.modified, intlLocale(locale)) : null
    if (!revisedAt && outlets.size === 0) return null

    return (
        <section className="page-wrap py-8">
            <div className="profile-measure border-t border-border/70 pt-5">
                <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em]" style={{ color: accent }}>
                    {t('colophon.eyebrow')}
                </p>
                <dl className="mt-3 flex flex-wrap gap-x-10 gap-y-4">
                    {revisedAt && (
                        <div>
                            <dt className="font-mono text-[10px] font-black uppercase tracking-[0.12em] text-muted">{t('colophon.revision')}</dt>
                            <dd className="mt-1 text-[14px] text-foreground/85">{revisedAt}</dd>
                        </div>
                    )}
                    {sourceUrls.length > 0 && (
                        <div>
                            <dt className="font-mono text-[10px] font-black uppercase tracking-[0.12em] text-muted">{t('colophon.sources')}</dt>
                            <dd className="mt-1 text-[14px] text-foreground/85">
                                {t('colophon.references', { count: sourceUrls.length })}
                                {outlets.size > 0 && ` · ${t('colophon.outlets', { count: outlets.size })}`}
                            </dd>
                        </div>
                    )}
                </dl>
                {references.length > 0 && (
                    <div className="mt-5">
                        <h2 className="font-mono text-[10px] font-black uppercase tracking-[0.12em] text-muted">{t('colophon.listTitle')}</h2>
                        <ol className="mt-2 max-w-[62ch] list-decimal pl-5 text-[13px] leading-[1.7] text-muted">
                            {references.map(ref => (
                                <li key={ref.url}>
                                    <LinkExterno tipo="nofollow" href={ref.url} className="break-words underline underline-offset-2 hover:text-foreground">
                                        {ref.title || new URL(ref.url).hostname.replace(/^www\./, '')}
                                    </LinkExterno>
                                </li>
                            ))}
                        </ol>
                    </div>
                )}
                {outlets.size > 0 && (
                    <p className="mt-4 max-w-[62ch] text-[12px] leading-[1.7] text-muted">
                        {t('colophonNote', { name, outlets: [...outlets].sort().join(', ') })}
                    </p>
                )}
            </div>
        </section>
    )
}
