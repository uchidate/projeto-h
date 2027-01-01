import { useTranslations } from 'next-intl'
import { BlockHeader } from '@/components/blocks/BlockHeader'
import { EpisodiosPainel } from '@/components/productions/EpisodiosPainel'
import type { ComponentProps } from 'react'

import { ANCORA } from './comum'

/** Episódios da produção: nota, votos, pico e queda por episódio. Some quando não há episódios. */
export function SecaoEpisodios({ title, episodios }: { title: string; episodios: ComponentProps<typeof EpisodiosPainel>['episodios'] }) {
    const t = useTranslations('profile')
    if (episodios.length === 0) return null
    return (
            <section id="episodios" className={ANCORA} data-bloco="producao-episodios">
            <BlockHeader title={t('production.episodesTitle', { title })} eyebrow={t('production.episodesKicker')} tone="muted" size="lg" />
            <EpisodiosPainel
                episodios={episodios}
                accent="#ff2d78"
                ariaLabel={t('production.episodesAria', { title })}
                textos={{
                    episodio: t('production.episodeLabel', { n: '{n}' }),
                    votos: t('production.episodeVotes', { n: '{n}' }),
                    posicao: t('production.episodeRank', { n: '{n}', total: '{total}' }),
                    semSinopse: t('production.episodeNoSynopsis'),
                    fonte: t('production.episodeSource'),
                    pico: t('production.episodePeak', { n: '{n}', nota: '{nota}' }),
                    menor: t('production.episodeLow', { n: '{n}', nota: '{nota}' }),
                    estreia: t('production.episodeStart'),
                    final: t('production.episodeEnd'),
                    minutos: t('production.episodeMinutes', { min: '{min}' }),
                }}
            />
        </section>
    )
}
