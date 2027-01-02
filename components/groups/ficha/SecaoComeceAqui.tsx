import { LinkExterno } from '@/components/ui/LinkExterno'
import type { Ficha } from './modelo'
import { KICKER, SERIF, H2, COL } from './comum'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { getWPImage, stripHtml } from '@/lib/utils'

/** Seção da ficha do grupo: ComeceAqui. */
export function SecaoComeceAqui({ f }: { f: Ficha }) {
    const { accent, clipesSemHit, comeceAqui, hits, memberPositions, name, porIntegrante, rotuloPosicao, t, trilhas } = f
    return (
        <>
            {comeceAqui && (
                <section id="comece" className="scroll-mt-28 border-t border-border py-10 sm:py-12" data-bloco="grupo-comece">
                    <div className={COL}>
                        <h2 className={H2}>{t('start')}</h2>
                        <p className="mt-2 text-[15px] text-muted">{t('startSub', { name })}</p>
                        <div className={`mt-6 grid gap-5 ${trilhas === 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2'}`}>
                            {hits.length >= 2 && (
                                <div className="border border-border-strong bg-surface p-5 sm:p-[22px]">
                                    <p className={KICKER} style={{ color: accent }}>{t('byHit')}</p>
                                    <p className={`${SERIF} mt-1.5 text-[22px] font-semibold sm:text-[24px]`}>{t('byHitTitle')}</p>
                                    <ul className="mt-4 flex flex-col gap-2.5">
                                        {hits.map(v => (
                                            <li key={v.id}>
                                                <LinkExterno href={`https://www.youtube.com/watch?v=${v.id}`} className="touch-target flex items-center gap-3.5 bg-background/40 p-2">
                                                    <span className="relative h-14 w-[100px] shrink-0 overflow-hidden bg-surface"><Image src={`https://img.youtube.com/vi/${v.id}/hqdefault.jpg`} alt="" fill sizes="100px" className="object-cover" /></span>
                                                    <span className="min-w-0"><span className="block truncate text-[15px] font-bold">{v.title}</span>{v.context && <span className="mt-0.5 block truncate text-[12px] text-muted">{v.context}</span>}</span>
                                                    <span aria-hidden className="ml-auto pr-1" style={{ color: accent }}>›</span>
                                                </LinkExterno>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {porIntegrante.length >= 2 && (
                            <div className="border border-border-strong bg-surface p-5 sm:p-[22px]">
                                <p className={KICKER} style={{ color: accent }}>{t('byMember')}</p>
                                <p className={`${SERIF} mt-1.5 text-[22px] font-semibold sm:text-[24px]`}>{t('byMemberTitle')}</p>
                                <ul className="mt-4 flex flex-col gap-2.5">
                                    {porIntegrante.map(m => {
                                        const foto = getWPImage(m._embedded, m.featured_image_url)
                                        const nome = stripHtml(m.title?.rendered ?? '')
                                        const pos = (memberPositions[m.slug] ?? []).map(rotuloPosicao).join(t('positionSep'))
                                        return (
                                            <li key={m.id}>
                                                <Link href={`/artists/${m.slug}`} className="touch-target flex items-center gap-3.5 bg-background/40 p-2">
                                                    <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-surface">{foto && <Image src={foto.src} alt="" fill sizes="56px" className="object-cover object-top" />}</span>
                                                    <span className="min-w-0"><span className="block truncate text-[15px] font-bold">{nome}</span>{pos && <span className="mt-0.5 block truncate text-[12px] text-muted">{pos}</span>}</span>
                                                    <span aria-hidden className="ml-auto pr-1" style={{ color: accent }}>›</span>
                                                </Link>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </div>
                            )}
                            {clipesSemHit.length >= 2 && (
                            <div className="border border-border-strong bg-surface p-5 sm:p-[22px]">
                                <p className={KICKER} style={{ color: accent }}>{t('byClip')}</p>
                                <p className={`${SERIF} mt-1.5 text-[22px] font-semibold sm:text-[24px]`}>{t('byClipTitle')}</p>
                                <ul className="mt-4 flex flex-col gap-2.5">
                                    {clipesSemHit.map(v => (
                                        <li key={v.id}>
                                            <LinkExterno href={`https://www.youtube.com/watch?v=${v.id}`} className="touch-target flex items-center gap-3.5 bg-background/40 p-2">
                                                <span className="relative h-14 w-[100px] shrink-0 overflow-hidden bg-surface"><Image src={`https://img.youtube.com/vi/${v.id}/hqdefault.jpg`} alt="" fill sizes="100px" className="object-cover" /></span>
                                                <span className="min-w-0"><span className="block truncate text-[15px] font-bold">{v.title}</span><span className="mt-0.5 block truncate text-[12px] text-muted">{t('clip')}</span></span>
                                                <span aria-hidden className="ml-auto pr-1" style={{ color: accent }}>›</span>
                                            </LinkExterno>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            )}
                        </div>
                    </div>
                </section>
            )}
        </>
    )
}
