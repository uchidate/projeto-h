import { useTranslations } from 'next-intl'
import Link from '@/components/i18n/LocalizedLink'
import type { WPGroup } from '@/lib/wordpress/types'
import { GroupTile } from '@/components/groups/lista/GroupTile'
import { GroupSectionHeading } from '@/components/groups/GroupSectionHeading'

interface Props {
    groups: WPGroup[]
    accent: string
    agencyName: string | null
}

export function GroupRelatedGroups({ groups, accent, agencyName }: Props) {
    const t = useTranslations('profile.ui')
    const tl = useTranslations('client.groupsLista')
    if (groups.length === 0) return null

    const visible = groups.slice(0, 6)
    const hasMore = groups.length > 6
    const title = agencyName ? t('sameAgency', { agency: agencyName }) : t('keepExploring')

    return (
        <div className="space-y-4">
            <GroupSectionHeading id="relacionados-titulo" eyebrow={t('discover')} title={title} accent={accent} />

            {/* Mobile: scroll horizontal; desktop: grid — mesma linguagem de capa quadrada da era rail */}
            <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0">
                {visible.map(rg => (
                    <div key={rg.id} className="w-[148px] shrink-0 snap-start sm:w-auto">
                        <GroupTile group={rg} tipos={{}} cor={rg.acf?.color ?? accent} cinza
                            textos={{ fandom: tl('fandom'), ended: tl('ended') }} />
                    </div>
                ))}
            </div>

            {hasMore && (
                <Link href="/groups" className="inline-block font-mono text-[11px] font-semibold text-muted transition-colors hover:text-foreground">
                    {t('moreGroups')}
                </Link>
            )}
        </div>
    )
}
