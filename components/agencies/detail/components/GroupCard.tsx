import { useTranslations } from 'next-intl'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'
import { optionalAccent } from '@/lib/agencies/presentation'
import { GroupTile } from '@/components/groups/lista/GroupTile'
import type { getGroups } from '@/lib/wordpress/groups'

/** Cartão de grupo da página da agência: o `GroupTile` do diretório com a cor do grupo, selo Ativo/Inativo e "desde {ano}". */
export function GroupCard({ group, locale = DEFAULT_LOCALE }: { group: Awaited<ReturnType<typeof getGroups>>['items'][number]; locale?: Locale }) {
    void locale
    const t = useTranslations('entity.agency.ui')
    return (
        <GroupTile
            group={group}
            tipos={{}}
            cor={optionalAccent(group.acf?.color)}
            textos={{
                fandom: '',
                ended: t('catalog.inactiveBadge'),
                hangul: true,
                status: { ativo: t('catalog.activeBadge'), inativo: t('catalog.inactiveBadge') },
                desde: (year) => t('catalog.since', { year }),
            }}
        />
    )
}
