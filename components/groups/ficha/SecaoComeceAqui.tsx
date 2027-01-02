import { LinkExterno } from '@/components/ui/LinkExterno'
import type { Ficha } from './modelo'
import { KICKER, SERIF, H2, COL } from './comum'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { stripHtml, imagemDe } from '@/lib/utils'
import { comDestaque } from '@/lib/ui/corDeDestaque'

/** Seção da ficha do grupo: ComeceAqui. */
export function SecaoComeceAqui({ f }: { f: Ficha }) {
    const { accent, clipesSemHit, comeceAqui, hits, memberPositions, name, porIntegrante, rotuloPosicao, t, trilhas } = f
    return (
        <>
            {comeceAqui && (
                <section id="comece" className="scroll-mt-28 border-t border-border py-10 sm:py-12" data-bloco="grupo-comece" style={comDestaque(accent)}>
                    <div className={COL}>
                        <h2 className={H2}>{t('start')}</h2>
                        <p className="mt-2 text-sz-15 text-muted">{t('startSub', { name })}</p>
                        <div className={`mt-6 grid gap-5 ${trilhas === 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2'}`}>
                            {hits.length >= 2 && (
                                <div className="border border-border-strong bg-surface p-5 sm:p-[22px]">
                                    <p className={`${KICKER} text-(--ac)`}>{t('byHit')}</p>
                                    <p className={`${SERIF} mt-1.5 text-sz-22 font-semibold sm:text-sz-24`}>{t('byHitTitle')}</p>
                                    <ul className="mt-4 flex flex-col gap-2.5">
                                        {hits.map(v => (
                                            <li key={v.id}>
                                                <LinkExterno href={`https://www.youtube.com/watch?v=${v.id}`} className="touch-target flex items-center gap-3.5 bg-background/40 p-2">
                                                    <span className="relative h-14 w-[100px] shrink-0 overflow-hidden bg-surface"><Image src={`https://img.youtube.com/vi/${v.id}/hqdefault.jpg`} alt="" fill sizes="100px" className="object-cover" /></span>
                                                    <span className="min-w-0"><span className="block truncate text-sz-15 font-bold">{v.title}</span>{v.context && <span className="mt-0.5 block truncate text-sz-12 text-muted">{v.context}</span>}</span>
                                                    <span aria-hidden className="ml-auto pr-1 text-(--ac)">›</span>
                                                </LinkExterno>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {porIntegrante.length >= 2 && (
                            <div className="border border-border-strong bg-surface p-5 sm:p-[22px]">
                                <p className={`${KICKER} text-(--ac)`}>{t('byMember')}</p>
                                <p className={`${SERIF} mt-1.5 text-sz-22 font-semibold sm:text-sz-24`}>{t('byMemberTitle')}</p>
                                <ul className="mt-4 flex flex-col gap-2.5">
                                    {porIntegrante.map(m => {
                                        const foto = imagemDe(m)
                                        const nome = stripHtml(m.title?.rendered ?? '')
                                        const pos = (memberPositions[m.slug] ?? []).map(rotuloPosicao).join(t('positionSep'))
                                        return (
                                            <li key={m.id}>
                                                <Link href={`/artists/${m.slug}`} className="touch-target flex items-center gap-3.5 bg-background/40 p-2">
                                                    <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-surface">{foto && <Image src={foto.src} alt="" fill sizes="56px" className="object-cover object-top" />}</span>
                                                    <span className="min-w-0"><span className="block truncate text-sz-15 font-bold">{nome}</span>{pos && <span className="mt-0.5 block truncate text-sz-12 text-muted">{pos}</span>}</span>
                                                    <span aria-hidden className="ml-auto pr-1 text-(--ac)">›</span>
                                                </Link>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </div>
                            )}
                            {clipesSemHit.length >= 2 && (
                            <div className="border border-border-strong bg-surface p-5 sm:p-[22px]">
                                <p className={`${KICKER} text-(--ac)`}>{t('byClip')}</p>
                                <p className={`${SERIF} mt-1.5 text-sz-22 font-semibold sm:text-sz-24`}>{t('byClipTitle')}</p>
                                <ul className="mt-4 flex flex-col gap-2.5">
                                    {clipesSemHit.map(v => (
                                        <li key={v.id}>
                                            <LinkExterno href={`https://www.youtube.com/watch?v=${v.id}`} className="touch-target flex items-center gap-3.5 bg-background/40 p-2">
                                                <span className="relative h-14 w-[100px] shrink-0 overflow-hidden bg-surface"><Image src={`https://img.youtube.com/vi/${v.id}/hqdefault.jpg`} alt="" fill sizes="100px" className="object-cover" /></span>
                                                <span className="min-w-0"><span className="block truncate text-sz-15 font-bold">{v.title}</span><span className="mt-0.5 block truncate text-sz-12 text-muted">{t('clip')}</span></span>
                                                <span aria-hidden className="ml-auto pr-1 text-(--ac)">›</span>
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
