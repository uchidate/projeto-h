import { useTranslations } from 'next-intl'
import { BlockHeader } from '@/components/blocks/BlockHeader'
import { MapaConexoes, type NoMapa } from '@/components/artists/MapaConexoes'

import { ANCORA } from './comum'

/** Mapa de conexões da produção: elenco com ficha e obras relacionadas. Só aparece com 4 ou mais nós. */
export function SecaoConexoes({ title, slug, poster, nos }: { title: string; slug: string; poster: string | null; nos: NoMapa[] }) {
    const t = useTranslations('profile')
    if (nos.length < 4) return null
    return (
            <section id="conexoes" className={ANCORA} data-bloco="producao-conexoes">
            <BlockHeader title={t('production.mapTitle', { title })} eyebrow={t('production.mapKicker')} tone="muted" size="lg" />
            <MapaConexoes centro={{ label: title, img: poster, href: `/productions/${slug}`, tipo: 'production' }} nos={nos} accent="#ff2d78" ariaLabel={t('production.mapAria', { title })} textos={{ voltar: t('artistC.mapBack'), abrir: t('artistC.mapOpen', { name: '{name}' }) }} />
            <p className="mx-auto mt-4 max-w-[560px] text-center text-[13px] text-muted">{t('production.mapHint')}</p>
        </section>
    )
}
