import { useTranslations } from 'next-intl'
import { GroupTile } from '@/components/groups/lista/GroupTile'
import type { WPGroup } from '@/lib/wordpress/types'
import { SectionTitleBar } from '@/components/ui/SectionTitleBar'

interface Props {
    groups: WPGroup[]
    artistName: string
    label: string
    accent: string
}

export function ArtistGroups({ groups, artistName, label, accent }: Props) {
    const t = useTranslations('profile.ui')
    if (!groups.length) return null
    const isSingleGroup = groups.length === 1
    return (
        <>
            <div className="mb-6 border-t pt-5 profile-measure" style={{ borderColor: `${accent}33` }}>
                <SectionTitleBar
                    eyebrow={label}
                    title={t('linkedGroups', { count: groups.length, name: artistName })}
                />
            </div>
            <p className="mb-6 max-w-[62ch] text-[0.98rem] leading-7 text-foreground-subtle">
                {t('linkedGroupsIntro')}
            </p>
            <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${isSingleGroup ? 'lg:grid-cols-1' : 'profile-measure lg:grid-cols-3'}`}>
                {groups.map(group => (
                    <div key={group.id} className={isSingleGroup ? 'max-w-[340px]' : undefined}>
                        <GroupTile group={group} tipos={{}}
                            textos={{
                                fandom: '',
                                ended: t('groupInactive'),
                                hangul: true,
                                status: { ativo: t('groupActive'), inativo: t('groupInactive') },
                                periodo: (inicio, fim) => `${inicio} – ${fim ?? t('groupUntilNow')}`,
                            }}
                            nota={isSingleGroup ? t('groupLinkIntro', { name: artistName }) : undefined} />
                    </div>
                ))}
            </div>
        </>
    )
}
