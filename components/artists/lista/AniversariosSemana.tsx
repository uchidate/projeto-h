import Image from 'next/image'
import { marcaSecao } from '@/lib/ui/listagem'
import { LinkDeSecao } from '@/components/ui/LinkDeSecao'
import Link from '@/components/i18n/LocalizedLink'
import { useTranslations } from 'next-intl'
import type { AniversarianteSemana } from '@/lib/artists/aniversarios'

const SERIF = 'font-[family-name:var(--font-playfair)]'

export function AniversariosSemana({ itens }: { itens: AniversarianteSemana[] }) {
    const t = useTranslations('client.artistsLista')
    if (itens.length === 0) return null
    return (
        <section aria-labelledby="aniversarios-titulo" data-bloco="lista-aniversarios" className="page-wrap pb-8 pt-2 sm:pb-10">
            <div className="flex items-baseline justify-between gap-4">
                <h2 id="aniversarios-titulo" className={`${SERIF} ${marcaSecao} text-[22px] font-semibold leading-tight sm:text-[32px]`}>
                    <span className="sm:hidden">{t('birthdaysShort')}</span><span className="hidden sm:inline">{t('birthdaysWeek')}</span>
                </h2>
                <LinkDeSecao href="/artists/birthdays" tom="texto">{t('seeAll')}</LinkDeSecao>
            </div>
            {/* No celular: só avatar, nome e data, sem caixa. O cartão com borda tomava o dobro da altura para a mesma informação. */}
            <ul className="-mx-4 mt-3.5 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-5 sm:grid sm:grid-cols-5 sm:gap-4 sm:overflow-visible sm:px-0">
                {itens.map((a, i) => (
                    <li key={a.slug} className="w-[88px] shrink-0 sm:w-auto">
                        <Link href={`/artists/${a.slug}`} data-posicao={i + 1}
                            className="flex h-full flex-col items-center gap-2 text-center sm:flex-row sm:gap-3.5 sm:border sm:border-border sm:bg-surface sm:p-3.5 sm:text-left sm:hover:border-accent/60">
                            <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-surface sm:bg-background">
                                {a.foto
                                    ? <Image src={a.foto} alt="" fill sizes="72px" className="object-cover object-top" />
                                    : <span aria-hidden className="flex h-full w-full items-center justify-center bg-accent text-[26px] font-bold text-[#0d0b0f]">{a.nome.charAt(0)}</span>}
                            </span>
                            <span className="min-w-0 max-w-full">
                                {/* No celular o nome reserva duas linhas, para a data ficar na mesma altura em todos. */}
                                <span className="line-clamp-2 block h-[2.4em] text-[12.5px] font-bold leading-[1.2] sm:h-auto sm:truncate sm:text-[15px] sm:leading-tight">{a.nome}</span>
                                <span className="mt-0.5 block text-[11px] font-semibold text-accent sm:text-[13px]">{a.quando}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
