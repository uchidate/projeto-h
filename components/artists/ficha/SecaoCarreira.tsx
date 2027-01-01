import type { Ficha } from './modelo'
import { ArtistCarreira } from '@/components/artists/ArtistCarreira'
import { KICKER, SERIF, H2, COL, BOTAO, Sec } from './comum'

export function SecaoCarreira({ f }: { f: Ficha }) {
    const { accent, awards, fases, keyMetrics, storyChapters, t, titulos } = f
    return (
        <>
            {/* Carreira em fases (a linha do tempo completa fica recolhida logo abaixo) */}
            {fases.length > 0 && (
                <section id="carreira" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]">
                    <div className={COL}>
                        <p className={`${KICKER} text-muted`}>{t('phasesKicker')}</p>
                        <h2 className={`mt-2 ${H2}`}>{t('phasesTitle', { count: fases.length })}</h2>
                        <ol className="mt-8 grid border-t-2 md:grid-cols-3" style={{ borderColor: accent }}>
                            {fases.map((f, i) => (
                                <li key={`${i}-${f.periodo}`} className="pb-2 pr-6 pt-[22px]">
                                    <span className="font-mono text-[12px]" style={{ color: accent }}>{f.periodo}</span>
                                    <span className={`mt-1.5 block ${SERIF} text-[24px] font-bold leading-tight`}>{f.titulo}</span>
                                    <span className="mt-2 line-clamp-3 block text-[14px] leading-[1.55] text-muted">{f.texto}</span>
                                    <a href="#carreira-completa" className="mt-3 inline-block text-[13px]">→ {t('readChapter').replace(' →', '')}</a>
                                </li>
                            ))}
                        </ol>
                        <details id="carreira-completa" className="mt-6 scroll-mt-28">
                            <summary className={`${BOTAO} list-none cursor-pointer`} style={{ borderColor: accent, color: accent }}>{t('timelineFull')}</summary>
                            <div className="mt-2">
                                <ArtistCarreira id="capitulos" eyebrow={titulos.dossier} titulo={titulos.story} tituloPremios={titulos.awards} capitulos={storyChapters} metricas={keyMetrics} premios={[]} accent={accent} />
                            </div>
                        </details>
                    </div>
                </section>
            )}
            {fases.length === 0 && awards.length > 0 && (
                <Sec id="carreira" kicker={t('phasesKicker')} title={t('awardsAndFacts')}>
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {awards.map((a, i) => (
                            <li key={i} className="border border-border p-4">
                                <span className={`${KICKER} text-[10px] text-muted`}>{a.year}</span>
                                <span className="mt-1.5 block font-bold">{a.category}{a.title ? ` · ${a.title}` : ''}</span>
                                {a.event && <span className="mt-1 block text-[12px] text-muted">{a.event}</span>}
                            </li>
                        ))}
                    </ul>
                </Sec>
            )}
        </>
    )
}
