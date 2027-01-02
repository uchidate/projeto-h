import Image from 'next/image'
import { BlockHeader } from '@/components/blocks/BlockHeader'
import Link from '@/components/i18n/LocalizedLink'
import { useTranslations } from 'next-intl'
import type { WPArtist } from '@/lib/wordpress/types'
import { getWPImage, stripHtml } from '@/lib/utils'

const NO_DESKTOP = 12

interface Props {
    title: string
    cast: WPArtist[]
    castRoles: Map<string, string>
}

/**
 * Elenco do computador. No celular o elenco aparece uma vez só, no topo da página (`ProductionResumo`); a
 * seção continua no HTML para a âncora `#elenco` (ver `AncoraElencoCelular`).
 */
export function ProductionElencoB({ title, cast, castRoles }: Props) {
    const t = useTranslations('profile.production')
    if (!cast.length) return null

    const dados = (artist: WPArtist) => ({
        nome: stripHtml(artist.title.rendered),
        foto: getWPImage(artist._embedded, artist.featured_image_url),
        papel: castRoles.get(artist.slug),
    })

    return (
        <section id="elenco" data-bloco="ficha-producao-elenco" aria-labelledby="h-elenco" className="scroll-mt-(--scroll-anchor-offset,134px) max-lg:hidden">
            <BlockHeader
                headingId="h-elenco"
                eyebrow={`01 · ${t('nav.cast')}`}
                tone="muted"
                title={t('summary.castOf', { title })}
                action={<span className="hidden text-[13px] text-muted lg:inline">{t('summary.castCount', { count: cast.length })}</span>}
            />

            <ul className="hidden grid-cols-4 gap-x-5 gap-y-7 lg:grid">
                {cast.slice(0, NO_DESKTOP).map(artist => {
                    const { nome, foto, papel } = dados(artist)
                    return (
                        <li key={artist.id}>
                            <Link href={`/artists/${artist.slug}`} className="group block">
                                <span className="relative block aspect-[6/7] overflow-hidden border border-border bg-surface">
                                    {foto ? (
                                        <Image src={foto.src} alt="" fill sizes="(min-width: 1280px) 210px, 20vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
                                    ) : (
                                        <span className="flex h-full items-center justify-center font-serif text-[64px] text-border-strong">{nome[0]}</span>
                                    )}
                                </span>
                                <span className="mt-3 block text-[16px] font-bold text-foreground group-hover:text-accent">{nome}</span>
                                {papel && <span className="mt-0.5 block text-[13px] text-muted">{papel}</span>}
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}
