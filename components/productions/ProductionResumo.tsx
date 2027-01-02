import { LinkExterno } from '@/components/ui/LinkExterno'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { useLocale, useTranslations } from 'next-intl'
import type { WPTerm } from '@/lib/wordpress/types'
import { href } from '@/lib/i18n/routes'
import { AtribuicaoJustWatch } from '@/components/productions/AtribuicaoJustWatch'
import { linkDaPlataforma } from '@/lib/productions/plataformas'
import { AncoraElencoCelular } from '@/components/productions/AncoraElencoCelular'

interface Props {
    title: string
    synopsis: string
    genres: WPTerm[]
    platforms: WPTerm[]
    /** Rostos do elenco para o celular, logo depois de "Onde assistir". */
    rostos?: Array<{ slug: string; nome: string; foto?: string; papel?: string }>
}

/**
 * Resumo logo abaixo do hero: o que quem chegou por busca quer saber em cinco
 * segundos — sinopse, gêneros, ONDE ASSISTIR e (no celular) quem atua.
 *
 * Na estrutura anterior a sinopse ficava a mais de 800 px de rolagem e o "onde
 * assistir" era um texto solto na faixa de métricas, escondido no celular (`hidden
 * sm:flex`), que é 83% do tráfego. Aqui ele é um cartão próprio e vem ANTES da
 * sinopse no celular (`order`): é a pergunta de maior intenção. O elenco vem logo
 * depois, no `ProductionElencoB`.
 *
 * Cada parte tem `data-bloco` próprio: a medição guarda só o caminho do destino, e
 * sem isso o clique em plataforma e o clique em ator seriam o mesmo bloco.
 *
 * O cartão de plataformas só existe com dado: em 2026-09 o catálogo inteiro não tinha
 * nenhuma, e uma caixa vazia em toda página seria pior que nada.
 */
export function ProductionResumo({ title, synopsis, genres, platforms, rostos = [] }: Props) {
    const t = useTranslations('profile.production')
    const locale = useLocale()
    const listagem = href('productions', undefined, locale)
    const temCartao = platforms.length > 0

    return (
        <section data-bloco="ficha-producao-resumo" aria-label={t('summary.summaryLabel', { title })} className="border-b border-border pb-8 pt-6 lg:pb-12 lg:pt-11">
            <div className={`grid gap-6 ${temCartao ? 'lg:grid-cols-[minmax(0,1fr)_430px] lg:gap-16' : ''}`}>
                <div className="min-w-0 lg:order-first">
                    <p className="mb-3 font-mono text-[10px] font-black uppercase tracking-[0.16em] text-muted">{t('summary.about')}</p>
                    {synopsis && <p className="max-w-[760px] text-[17px] leading-relaxed text-foreground/90 lg:text-[22px] lg:leading-[1.6]">{synopsis}</p>}
                    <div className="mt-4 flex flex-wrap items-center gap-2.5 lg:mt-6">
                        {genres.map(g => (
                            <Link key={g.id} href={`${listagem}?genre=${g.slug}`}
                                className="border border-border-strong px-3.5 py-2 text-[13px] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent">
                                {g.name}
                            </Link>
                        ))}
                        <a href="#dossie" className="ml-1 font-mono text-[10px] font-black uppercase tracking-[0.12em] text-accent hover:text-accent-strong">
                            {t('summary.readFull')} ↓
                        </a>
                    </div>
                </div>

                {rostos.length > 0 && (
                    <div id="elenco-celular" className="order-[-1] min-w-0 scroll-mt-28 lg:hidden" data-bloco="ficha-producao-rostos">
                        <AncoraElencoCelular />
                        <h2 className="font-serif text-[20px] font-bold text-foreground">{t('summary.mainCast')}</h2>
                        <ul className="no-scrollbar -mx-4 mt-3 flex gap-3 overflow-x-auto px-4">
                            {rostos.map(r => (
                                <li key={r.slug} className="w-[72px] shrink-0 text-center">
                                    <Link href={`/artists/${r.slug}`} className="block">
                                        <span className="relative block h-[72px] w-[72px] overflow-hidden rounded-full border-2 border-accent">
                                            {r.foto
                                                ? <Image src={r.foto} alt="" fill sizes="72px" className="object-cover object-top" />
                                                : <span className="flex h-full items-center justify-center font-serif text-[28px] text-accent/40">{r.nome[0]}</span>}
                                        </span>
                                        <span className="mt-1.5 line-clamp-2 block text-[11px] font-bold leading-tight text-foreground">{r.nome}</span>
                                        {r.papel && <span className="mt-0.5 line-clamp-2 block text-[10px] leading-tight text-muted">{r.papel}</span>}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {temCartao && (
                    <div id="onde-assistir" data-bloco="ficha-producao-onde-assistir" className="order-first min-w-0 scroll-mt-28 self-start border border-border bg-surface p-4 max-lg:w-full max-lg:border-0 max-lg:bg-transparent max-lg:p-0 sm:p-6 lg:order-none">
                        <h2 className="mb-3 font-mono text-[10px] font-black uppercase tracking-[0.16em] text-muted lg:mb-4">{t('summary.whereToWatch')}</h2>
                        <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-2.5">
                            {platforms.map(p => {
                                const { href: destino, direto } = linkDaPlataforma(p.slug, title)
                                return (
                                    <LinkExterno tipo="nofollow" key={p.id} href={destino}
                                        aria-label={t(direto ? 'summary.openOnPlatform' : 'summary.searchOnJustWatch', { platform: p.name })}
                                        className="touch-target flex items-center justify-between gap-2 rounded-full border border-border-strong bg-background px-4 py-2 transition-colors hover:border-accent/60 lg:gap-4 lg:rounded-none lg:py-3.5">
                                        <span className="text-[14px] font-bold text-foreground lg:text-[16px]">{p.name}</span>
                                        <span aria-hidden="true" className="text-[18px] text-accent">↗</span>
                                    </LinkExterno>
                                )
                            })}
                        </div>
                        <Link href={listagem} className="mt-3 inline-block font-mono text-[10px] font-black uppercase tracking-[0.12em] text-muted hover:text-accent max-lg:hidden">
                            {t('summary.browseByPlatform')} →
                        </Link>
                        <AtribuicaoJustWatch className="mt-3.5 block" />
                    </div>
                )}
            </div>
        </section>
    )
}
