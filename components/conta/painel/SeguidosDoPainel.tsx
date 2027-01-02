import { useTranslations } from 'next-intl'
import { SecaoDoPainel, LinkDeSecao } from '@/components/conta/SecaoDoPainel'
import type { WPArtist, WPGroup } from '@/lib/wordpress/types'
import { tituloDe, imagemDe } from '@/lib/utils'
import { FollowedMiniCard } from './comum'

type T = ReturnType<typeof useTranslations<'client.conta.dashboard'>>
type TC = ReturnType<typeof useTranslations<'client.conta.common'>>

interface Props {
    t: T
    tc: TC
    followedArtists: WPArtist[]
    followedGroups: WPGroup[]
}

/** Artistas e grupos que a pessoa segue. */
export function SeguidosDoPainel({ t, tc, followedArtists, followedGroups }: Props) {
    return (
            <SecaoDoPainel
                eyebrow={tc('wave')}
                title={t('followingTitle')}
                acao={(
                    <div className="flex gap-3">
                        <LinkDeSecao href="/artists">{tc('artists')}</LinkDeSecao>
                        <LinkDeSecao href="/groups">{tc('groups')}</LinkDeSecao>
                    </div>
                )}
            >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {followedArtists.map(artist => {
                        const image = imagemDe(artist)
                        const roles = (artist.acf?.roles ?? []).slice(0, 1).join(', ')
                        return (
                            <FollowedMiniCard
                                key={`artist-${artist.id}`}
                                href={`/artists/${artist.slug}`}
                                title={tituloDe(artist)}
                                subtitle={roles || artist.acf?.name_hangul || t('artist')}
                                imageUrl={image?.src}
                            />
                        )
                    })}
                    {followedGroups.map(group => {
                        const image = imagemDe(group)
                        return (
                            <FollowedMiniCard
                                key={`group-${group.id}`}
                                href={`/groups/${group.slug}`}
                                title={tituloDe(group)}
                                subtitle={group.acf?.fandom_name ? t('fandom', { name: group.acf.fandom_name }) : t('group')}
                                imageUrl={image?.src}
                            />
                        )
                    })}
                </div>
            </SecaoDoPainel>
    )
}
