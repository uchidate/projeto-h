import type { Ficha } from './modelo'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { ContentStateButton } from '@/components/features/ContentStateButton'
import { ChamadaEmMovimento } from '@/components/movimento/ChamadaEmMovimento'
import { ChamadasDeEspecial } from '@/components/movimento/ChamadasDeEspecial'
import { anoDe, nota, KICKER, SERIF, COL } from './comum'

/** Cabeçalho da ficha: foto, nome, papéis, fatos rápidos e botões de ação. */
export function TopoFicha({ f }: { f: Ficha }) {
    const { accent, acf, artist, awards, careerStatement, comPoster, destaques, especial, idade, image, lugarCurto, name, nomeGrupo, obrasPrimeiro, papelAtual, productions, t, temMusica, temas, tituloDe, tp } = f
    return (
            <header className="relative isolate overflow-hidden">
                {/* sizes cap em 1440px (o header não tem largura própria; herda do <main>,
                    que tem max-w-[1440px]) e quality bem baixa: blur-[40px] apaga qualquer
                    detalhe que uma quality maior preservaria, então é puro desperdício de
                    bytes — mesmo raciocínio aplicado ao hero de produção. */}
                {image && <Image src={image.src} alt="" fill fetchPriority="low" quality={20} sizes="(min-width: 1440px) 1440px, 100vw" aria-hidden className="-z-20 scale-125 object-cover object-[center_20%] opacity-40 blur-[40px] saturate-[1.3]" />}
                <div aria-hidden className="absolute inset-0 -z-10" style={{ background: 'radial-gradient(60% 80% at 20% 30%, color-mix(in srgb, var(--color-accent) 30%, transparent), transparent 70%), linear-gradient(to bottom, transparent, var(--color-bg) 96%)' }} />
                <div className={`${COL} grid grid-cols-[132px_minmax(0,1fr)] items-end gap-x-4 gap-y-4 py-8 max-sm:!grid-cols-1 max-sm:gap-y-0 max-sm:pt-0 sm:grid-cols-[300px_minmax(0,1fr)] sm:gap-x-12 sm:py-10 xl:grid-cols-[300px_minmax(0,1fr)_300px]`}>
                    {image ? (
                        <Image src={image.src} alt={image.alt || name} width={300} height={400} priority sizes="(min-width: 640px) 300px, 132px"
                            className="aspect-[3/4] w-full object-cover max-sm:-mx-4 max-sm:aspect-square max-sm:w-[calc(100%+2rem)] max-sm:max-w-none max-sm:object-top max-sm:!shadow-none sm:row-span-2" style={{ boxShadow: `10px 10px 0 ${accent}, 0 30px 80px rgba(0,0,0,.7)` }} />
                    ) : (
                        <div className={`flex aspect-[3/4] w-full items-center justify-center border border-border bg-surface text-center text-muted sm:row-span-2 ${KICKER}`}>{t('noPhoto')}</div>
                    )}
                    <div className="min-w-0 self-end max-sm:relative max-sm:-mx-4 max-sm:-mt-28 max-sm:bg-linear-to-t max-sm:from-black/90 max-sm:via-black/55 max-sm:to-transparent max-sm:px-4 max-sm:pb-3 max-sm:pt-12 max-sm:text-white sm:self-auto">
                        <p className={`${KICKER} text-muted max-sm:text-white/80`}>{papelAtual}</p>
                        <h1 className={`mt-2 ${SERIF} text-[40px] font-bold leading-[.96] sm:text-[88px]`}>{name}<span style={{ color: accent }}>.</span></h1>
                    </div>
                    <div className="col-span-2 max-sm:col-span-1 sm:col-span-1 sm:self-start xl:col-start-2">
                        {careerStatement && <p className={`${SERIF} max-w-[760px] max-sm:hidden text-[20px] leading-[1.2] sm:text-[28px]`}>{careerStatement}</p>}
                        <p className="flex flex-wrap gap-x-5 gap-y-1 pt-3 text-[13px] text-foreground-subtle sm:mt-5 sm:gap-x-7 sm:pt-0 sm:text-[15px]">
                            {idade != null && <span><b className="text-foreground">{t('ageYears', { count: idade })}</b>{lugarCurto ? ` · ${lugarCurto}` : ''}</span>}
                            {acf.debut_date && <span>{t('debutLabel')} <b className="text-foreground">{String(acf.debut_date).slice(0, 4)}</b></span>}
                            {nomeGrupo && <span>{t('groupFact')} <b className="text-foreground">{nomeGrupo}</b></span>}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2 max-sm:[&>a]:rounded-full sm:mt-[22px] sm:gap-3">
                            {(() => {
                                const primario = 'touch-target inline-flex h-11 min-w-0 flex-1 items-center justify-center bg-accent px-3 text-[14px] font-extrabold text-[#0d0b0f] hover:opacity-90 sm:h-12 sm:flex-none sm:px-7 sm:text-[15px]'
                                const secundario = 'touch-target inline-flex h-11 min-w-0 flex-1 items-center justify-center border border-border-strong px-3 text-[14px] font-semibold hover:border-accent/60 sm:h-12 sm:flex-none sm:px-6 sm:text-[15px]'
                                const ouvir = (estilo: string) => temMusica && <a href="#musica" className={estilo}>{estilo === primario && <span aria-hidden className="max-sm:hidden">▶&nbsp;</span>}{t('listenNow')}</a>
                                // No celular o rótulo encurta ("Ver obras" -> "Obras"), para os três botões caberem numa linha.
                                const assistir = (estilo: string) => productions.length > 0 && <a href="#obras" className={estilo}><span className="sm:hidden">{t('filmography')}</span><span className="max-sm:hidden">{t('watchWorks')}</span></a>
                                return obrasPrimeiro ? <>{assistir(primario)}{ouvir(secundario)}</> : <>{ouvir(primario)}{assistir(secundario)}</>
                            })()}
                            <ContentStateButton objectId={artist.id} objectType="artist" label={t('follow')} activeLabel={tp('ui.following')} variant="outline" compactMobile />
                        </div>
                        <ChamadaEmMovimento item={especial} />
                        <ChamadasDeEspecial itens={temas} quem={name} />
                        {/* Celular e tablet: o aside "Em destaque" só existe a partir de xl; aqui vai um cartão compacto logo abaixo dos botões. */}
                        {comPoster.length > 1 && (
                            <div data-bloco="ficha-artista-capas" className="mt-5 sm:hidden">
                                <div className="flex items-baseline justify-between">
                                    <h2 className={`${SERIF} text-[20px] font-bold`}>{t('heroWorks')}</h2>
                                    <a href="#obras" className="text-[12px] font-bold text-accent">{t('heroSeeAll')} →</a>
                                </div>
                                <ul className="-mx-4 mt-3 flex gap-2.5 overflow-x-auto px-4 pb-1">
                                    {[...comPoster].sort((a, b) => nota(b.p) - nota(a.p) || anoDe(b.p) - anoDe(a.p)).slice(0, 10).map((x, i) => (
                                        <li key={x.p.id} className="w-[100px] shrink-0">
                                            <Link href={`/productions/${x.p.slug}`} data-posicao={i + 1} className="block">
                                                <span className="relative block aspect-2/3 overflow-hidden rounded-lg bg-surface">
                                                    <Image src={x.img!.src} alt="" fill sizes="100px" className="object-cover" />
                                                </span>
                                                <span className="mt-1.5 block truncate text-[11px] font-bold">{tituloDe(x.p)}</span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {(destaques[0] || awards[0]) && (
                            <div data-bloco="ficha-destaque-compacto" className="mt-5 xl:hidden">
                                {destaques[0] && (
                                    <Link href={`/productions/${destaques[0].p.slug}`} data-posicao={1}
                                        className={`group flex items-center gap-3.5 border-l-[3px] bg-background/50 p-2.5 pr-3 backdrop-blur-sm ${comPoster.length > 1 ? 'max-sm:hidden' : ''}`} style={{ borderColor: accent }}>
                                        <Image src={destaques[0].img!.src} alt="" width={48} height={68} sizes="48px" className="h-[68px] w-12 shrink-0 object-cover" style={{ boxShadow: `3px 3px 0 ${accent}` }} />
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">
                                                <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />{t('heroTopWork')}
                                            </span>
                                            <span className={`mt-1 line-clamp-2 block ${SERIF} text-[17px] font-bold italic leading-[1.1]`}>{tituloDe(destaques[0].p)}</span>
                                            {anoDe(destaques[0].p) > 0 && <span className="mt-0.5 block font-mono text-[11px] text-muted">{anoDe(destaques[0].p)}</span>}
                                        </span>
                                        <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[14px] font-black text-[#0d0b0f]" style={{ background: accent }}>→</span>
                                    </Link>
                                )}
                                {awards[0] && (
                                    <p className="mt-2 flex items-start gap-2 px-2.5 py-2 text-[12px] leading-snug" style={{ background: 'color-mix(in srgb, #f5b301 14%, transparent)', boxShadow: 'inset 3px 0 0 #f5b301' }}>
                                        <span aria-hidden className="leading-none">🏆</span>
                                        <span className="min-w-0 text-foreground"><span className="font-semibold">{[awards[0].title, awards[0].category].filter(Boolean).join(' · ')}</span>{awards[0].year ? ` (${awards[0].year})` : ''}</span>
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                    {/* Em telas largas a metade direita ficava vazia: obra de maior nota e prêmio mais recente, o que a pessoa procura primeiro. */}
                    {(destaques[0] || awards[0]) && (
                        <aside aria-label={t('heroHighlights')} data-bloco="ficha-destaque" className="hidden self-end border-l-[3px] bg-background/40 p-5 backdrop-blur-sm xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:flex xl:flex-col xl:gap-5" style={{ borderColor: accent }}>
                            <p className={`${KICKER} text-muted`}>{t('heroHighlights')}</p>
                            {destaques[0] && (
                                <Link href={`/productions/${destaques[0].p.slug}`} className="group flex items-center gap-5">
                                    <Image src={destaques[0].img!.src} alt="" width={72} height={104} sizes="72px" className="h-[104px] w-[72px] shrink-0 object-cover transition-transform duration-300 group-hover:-translate-y-0.5" style={{ boxShadow: `5px 5px 0 ${accent}, 0 14px 30px rgba(0,0,0,.5)` }} />
                                    <span className="min-w-0">
                                        <span className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">
                                            <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />{t('heroTopWork')}
                                        </span>
                                        <span className={`mt-1.5 block ${SERIF} text-[22px] font-bold italic leading-[1.08] group-hover:underline`}>{tituloDe(destaques[0].p)}</span>
                                        {anoDe(destaques[0].p) > 0 && <span className="mt-1.5 block font-mono text-[12px] text-muted">{anoDe(destaques[0].p)}</span>}
                                    </span>
                                </Link>
                            )}
                            {awards[0] && (
                                <div className="flex items-start gap-3 p-3" style={{ background: 'color-mix(in srgb, #f5b301 14%, transparent)', boxShadow: 'inset 3px 0 0 #f5b301' }}>
                                    <span aria-hidden className="text-[18px] leading-none">🏆</span>
                                    <span className="min-w-0">
                                        <span className="block font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">{t('heroAward')}</span>
                                        <span className="mt-1 block text-[14px] font-semibold leading-snug text-foreground">{[awards[0].title, awards[0].category].filter(Boolean).join(' · ')}{awards[0].year ? ` (${awards[0].year})` : ''}</span>
                                    </span>
                                </div>
                            )}
                        </aside>
                    )}
                </div>
                {image?.credit && <p className={`${COL} pb-2 font-mono text-[10px] leading-snug text-muted/70`}>{image.credit}</p>}
            </header>
    )
}
