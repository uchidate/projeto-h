import type { Ficha } from './modelo'
import { MarcosFaixa } from '@/components/artists/MarcosFaixa'
import { KICKER, H2, COL } from './comum'
import { comDestaque } from '@/lib/ui/corDeDestaque'

/** Linha do tempo de marcos (estreia, fases, obras e prêmios) para quem não tem outra linha do tempo. */
export function SecaoMarcos({ f }: { f: Ficha }) {
    const { accent, anosMarcos, marcos, nObras, nPremios, name, t } = f
    return (
                <section id="marcos" data-bloco="ficha-linha-do-tempo" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]">
                    <div className={COL}>
                        <p className={`${KICKER} text-muted`}>{t('marcosKicker')}</p>
                        <h2 className={`mt-2 ${H2}`}>{t('marcosTitle', { name })}</h2>
                        <ul className="mt-5 flex flex-wrap gap-2">
                            {[
                                anosMarcos > 0 && t('marcosStatAnos', { count: anosMarcos }),
                                nObras > 0 && t('marcosStatObras', { count: nObras }),
                                nPremios > 0 && t('marcosStatPremios', { count: nPremios }),
                            ].filter(Boolean).map(txt => (
                                <li key={String(txt)} className="border border-border px-3 py-1.5 font-mono text-sz-12 font-bold text-(--ac)" style={comDestaque(accent)}>{txt}</li>
                            ))}
                        </ul>
                        <div className="mt-8">
                            <MarcosFaixa
                                marcos={marcos}
                                accent={accent}
                                ariaLabel={t('marcosAria', { name })}
                                tipos={{ estreia: t('marcoTipoEstreia'), fase: t('marcoTipoFase'), obra: t('marcoTipoObra'), premio: t('marcoTipoPremio') }}
                            />
                        </div>
                    </div>
                </section>
    )
}
