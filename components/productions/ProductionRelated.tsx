import { useTranslations } from 'next-intl'
import Link from '@/components/i18n/LocalizedLink'
import type { WPProduction, WPTerm } from '@/lib/wordpress/types'
import { ProductionCard } from '@/components/productions/ProductionCard'
import { BlockHeader } from '@/components/blocks/BlockHeader'

interface Props {
    related: WPProduction[]
    genres: WPTerm[]
    /** Na coluna principal (ao lado da sidebar): uma fileira de 6 cards (não empurra a sinopse), sem a margem de bloco de página inteira. */
    naColuna?: boolean
}

export function ProductionRelated({ related, genres, naColuna = false }: Props) {
    const t = useTranslations('profile.ui')
    if (!related.length) return null
    return (
        <div data-bloco="ficha-producao-relacionadas" className={naColuna ? 'border-t border-border pt-8' : 'mt-14 border-t border-border pt-10'}>
            <BlockHeader size="sm" title={t('youMayLike')} action={genres.length > 0 ? (
                <Link href={`/productions?genre=${genres[0].slug}`}
                    className="font-mono text-[11px] text-accent hover:underline uppercase tracking-[0.06em]">
                    {t('seeMore')}
                </Link>
            ) : undefined} />
            <div className={naColuna ? 'grid grid-cols-3 lg:grid-cols-6 gap-x-3 gap-y-5' : 'grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-3 gap-y-5'}>
                {(naColuna ? related.slice(0, 6) : related).map(prod => (
                    <ProductionCard key={prod.id} production={prod}
                        sizes="(max-width: 640px) 33vw, (max-width: 1024px) 20vw, 14vw" />
                ))}
            </div>
        </div>
    )
}
