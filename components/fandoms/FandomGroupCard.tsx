import { getTranslations } from 'next-intl/server'
import type { WPGroup } from '@/lib/wordpress/types'
import { GroupTile } from '@/components/groups/lista/GroupTile'
import type { Locale } from '@/lib/i18n/config'

/** Cartão do grupo dentro da página da torcida: o `GroupTile` em linha, na cor da torcida. */
export async function FandomGroupCard({ group, cor, tinta, locale = 'pt' }: { group: WPGroup; cor: string; tinta: string; locale?: Locale }) {
    const t = await getTranslations({ locale, namespace: 'client.fandoms' })
    return (
        <GroupTile group={group} tipos={{}} textos={{ fandom: '', ended: '' }}
            emLinha={{
                cor, tinta, ver: t('cardSee'), encerrado: t('cardEnded'),
                fotoAlt: (name) => t('cardPhotoAlt', { name }),
                desde: (year) => t('cardSince', { year }),
            }} />
    )
}
