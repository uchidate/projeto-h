import { HtmlDoWordPress } from '@/components/ui/HtmlDoWordPress'
import { useTranslations } from 'next-intl'
import { TextoRecolhivel } from '@/components/blocks/TextoRecolhivel'
import { SectionHeader } from '@/components/agencies/detail/components/SectionHeader'
import type { AgencyView } from '@/components/agencies/detail/lib/carregarAgencia'

export function AgencyAbout({ view }: { view: AgencyView }) {
    const t = useTranslations('entity.agency.ui')
    const { contentHtml, contentLead, contentRest, excerptText, aboutFallback } = view
    return (
        <section id="sobre" className="scroll-mt-(--scroll-anchor-offset,106px)">
            <SectionHeader label={t('aboutLabel')} title={t('aboutTitle')} count={null} />
            <div className="mt-6 border-l-2 border-(--ac) pl-4 sm:pl-6">
                {contentHtml ? (
                    <div className="max-w-4xl">
                        <HtmlDoWordPress
                            className="profile-prose prose prose-base max-w-none prose-headings:font-black prose-a:text-accent prose-a:no-underline dark:prose-invert prose-a:hover:underline"
                            html={contentLead}
                        />
                        {contentRest && (
                            <TextoRecolhivel label={t('continueReading')}>
                                <HtmlDoWordPress
                                    className="profile-prose prose prose-base max-w-none prose-headings:font-black prose-a:text-accent dark:prose-invert"
                                    html={contentRest}
                                />
                            </TextoRecolhivel>
                        )}
                    </div>
                ) : (
                    <p className="text-[15px] leading-[1.85] text-foreground/80 max-w-3xl">{excerptText || aboutFallback}</p>
                )}
            </div>
        </section>
    )
}
