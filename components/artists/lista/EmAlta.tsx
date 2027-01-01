import { marcaSecao } from '@/lib/ui/listagem'
import { useTranslations } from 'next-intl'
import type { WPArtist } from '@/lib/wordpress/types'
import { ArtistCard } from '@/components/artists/ArtistCard'
import { grupoDe } from '@/components/artists/lista/GanchoArtista'

const SERIF = 'font-[family-name:var(--font-playfair)]'

/**
 * Os vinte primeiros da ordem "Em alta", com número de posição no rosto. Do tablet para cima, uma grade só (2 fileiras
 * de 8 no desktop); no celular, os 3 primeiros na grade e do 4º em diante numa linha que rola de lado.
 */
export function EmAlta({ artistas, verTodos, grupos = {} }: { artistas: WPArtist[]; verTodos: string; grupos?: Record<number, string> }) {
    const t = useTranslations('client.artistsLista')
    if (artistas.length === 0) return null
    const cartao = (a: WPArtist, i: number, classe: string) => (
        <li key={a.id} className={classe}>
            <ArtistCard artist={a} variant="diretorio" posicao={i + 1} grupoNome={grupoDe(a, grupos)} priority={i < 4} showTrendingBadge={false}
                sizes={i === 0 ? '(max-width: 640px) 66vw, (max-width: 1024px) 25vw, 12vw' : '(max-width: 640px) 33vw, (max-width: 1024px) 25vw, 12vw'} />
        </li>
    )
    return (
        <section aria-labelledby="em-alta-titulo" data-bloco="lista-em-alta" className="page-wrap pb-6 pt-3 sm:pb-10 sm:pt-6">
            <div className="flex items-baseline justify-between gap-4">
                <h2 id="em-alta-titulo" className={`${SERIF} ${marcaSecao} text-[22px] font-semibold leading-tight sm:text-[38px]`}>{t('trendingNow')}</h2>
                <a href={verTodos} className="text-[13px] font-semibold text-accent sm:text-[14px]">{t('seeAll')}</a>
            </div>
            <ul className="mt-3 grid grid-cols-3 gap-2 sm:mt-7 sm:grid-cols-5 sm:gap-4 lg:grid-cols-10">
                {artistas.map((a, i) => cartao(a, i, `min-w-0 ${i === 0 ? 'max-sm:col-span-2 max-sm:row-span-2' : ''} ${i > 2 ? 'max-sm:hidden' : ''}`))}
            </ul>
            {artistas.length > 3 && (
                <ul data-bloco="lista-em-alta-rolagem" className="mt-2 flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] sm:hidden [&::-webkit-scrollbar]:hidden">
                    {artistas.slice(3).map((a, i) => cartao(a, i + 3, 'w-[30.5%] min-w-0 shrink-0 snap-start'))}
                </ul>
            )}
        </section>
    )
}
