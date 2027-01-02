import type { Ficha } from './modelo'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { NaTela } from '@/components/artists/NaTela'
import { anoDe, KICKER, SERIF, COL, BOTAO, Sec } from './comum'
import { comDestaque } from '@/lib/ui/corDeDestaque'
import { Expansivel } from '@/components/ui/Expansivel'

export function SecaoObras({ f }: { f: Ficha }) {
    const { accent, destaques, grafias, naTela, name, nodes, obrasDaTela, productions, t, tc, tituloDe } = f
    return naTela ? (
        <section id="obras" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]" style={comDestaque(accent)}>
            <div className={COL}>
                <NaTela obras={obrasDaTela} accent={accent} kicker={t('marcosKicker')} titulo={tc('filmography.titleNamed', { name })}
                    alternativas={grafias.length > 0 ? tc('filmography.alsoSpelled', { names: grafias.join(', ') }) : undefined} />
            </div>
        </section>
    ) : (
        <>
            {/* Obras: as três de maior nota e o caminho para a lista inteira */}
            {productions.length > 0 && (
                <Sec id="obras" kicker={t('worksKicker')} title={t('worksTitle')}>
                    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                        {destaques.map(({ p, img }, i) => (
                            <li key={p.id}>
                                <Link href={`/productions/${p.slug}`} className="group relative flex h-[260px] flex-col justify-end overflow-hidden border border-border p-4 sm:h-[300px] sm:p-[18px]">
                                    <Image src={img!.src} alt={img!.alt || tituloDe(p)} fill sizes="(min-width: 1024px) 25vw, 50vw" className="-z-20 object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
                                    <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/40 to-transparent" />
                                    <span aria-hidden className="absolute right-2.5 -top-1.5 text-[88px] font-extrabold leading-none text-white/15 sm:text-[120px]">{String(i + 1).padStart(2, '0')}</span>
                                    <span className={`${KICKER} block text-sz-10 sm:text-sz-11 text-(--ac)`}>{[anoDe(p) || null].filter(Boolean).join(' · ')}</span>
                                    <span className={`mt-1.5 block ${SERIF} text-[19px] font-bold leading-[1.1] text-white sm:text-sz-22`}>{tituloDe(p)}</span>
                                    <span className="mt-2 block text-sz-12 text-white/80">{t('watch')}</span>
                                </Link>
                            </li>
                        ))}
                        <li>
                            <a href="#obras-completas" className="relative flex h-[260px] flex-col justify-end overflow-hidden border border-border bg-linear-to-br from-[#241a33] to-[#15101a] p-4 sm:h-[300px] sm:p-[18px]">
                                <span aria-hidden className="absolute right-2.5 -top-1.5 text-[88px] font-extrabold leading-none text-white/10 sm:text-[120px]">→</span>
                                <span className={`${KICKER} block text-sz-10 sm:text-sz-11 text-(--ac)`}>{t('workListKicker')}</span>
                                <span className={`mt-1.5 block ${SERIF} text-[19px] font-bold leading-[1.1] sm:text-sz-22`}>{t('seeFilmography', { count: productions.length })}</span>
                            </a>
                        </li>
                    </ul>
                    <Expansivel id="obras-completas" className="mt-6 scroll-mt-28" resumoClassName={`${BOTAO} list-none border-(--ac) text-(--ac)`} resumo={t('seeAllWorks')}>
                        <div className="mt-4">{nodes.filmografia}</div>
                    </Expansivel>
                </Sec>
            )}
        </>
    )
}
