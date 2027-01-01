import type { Locale } from '@/lib/i18n/config'
import Link from '@/components/i18n/LocalizedLink'
import type { useTranslations } from 'next-intl'
import { href } from '@/lib/i18n/routes'
import type { WPArtist, WPAgency, WPGroup } from '@/lib/wordpress/types'
import { ArtistNextRead } from '@/components/artists/ArtistNextRead'

interface Props {
    relatedArtists: WPArtist[]
    connectionGroup: WPGroup | undefined
    agency: WPAgency | undefined
    accent: string
    locale: Locale
    t: ReturnType<typeof useTranslations<'profile'>>
}

/** Próxima leitura: outros artistas ligados a este, ou os atalhos para as listas. */
export function FimDaFicha({ relatedArtists, connectionGroup, agency, accent, locale, t }: Props) {
    return (
        <>
        {relatedArtists.length > 0 ? (
            <ArtistNextRead artists={relatedArtists} connectionGroup={connectionGroup} agency={agency} accent={accent} />
        ) : (
            <div className="border-t border-border/40">
                <div className="page-wrap py-6">
                    <div className="flex flex-wrap gap-4">
                        <Link href={href('artists', undefined, locale)} className="touch-target inline-flex items-center font-mono text-[12px] text-muted transition-colors hover:text-accent">{t('artist.allArtists')}</Link>
                        <Link href={href('groups', undefined, locale)} className="touch-target inline-flex items-center font-mono text-[12px] text-muted transition-colors hover:text-accent">{t('artist.kpopGroups')}</Link>
                    </div>
                </div>
            </div>
        )}
        </>
    )
}
