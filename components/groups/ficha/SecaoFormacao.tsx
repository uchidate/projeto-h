import type { Ficha } from './modelo'
import { H2, COL } from './comum'
import { CartaoDeIntegrante } from '@/components/groups/integrante/CartaoDeIntegrante'

/** Seção da ficha do grupo: Formacao. */
export function SecaoFormacao({ f }: { f: Ficha }) {
    const { accent, activeMembers, formerMembers, formerSemFicha, t, temFormacao } = f
    return (
        <>
            {temFormacao && (
                <section id="formacao" className="scroll-mt-28 border-t border-border py-10 sm:py-12" data-bloco="grupo-formacao">
                    <div className={COL}>
                        <h2 className={H2}>{t('lineupTitle')}</h2>
                        <p className="mt-2 text-[15px] text-muted">{t('lineupSub')}</p>
                        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-5">
                            {[...activeMembers.map(m => ({ m, ex: false })), ...formerMembers.map(m => ({ m, ex: true }))].map(({ m, ex }) => (
                                <CartaoDeIntegrante key={m.id} variante="formacao" membro={m} ex={ex} accent={accent} rotulo={ex ? t('lineupFormer') : t('lineupActive')} />
                            ))}
                            {formerSemFicha.map(e => (
                                <li key={e.slug} className="opacity-60">
                                    <span className="flex aspect-3/4 items-end bg-surface p-3 text-[15px] font-bold">{e.name}</span>
                                    <span className="mt-2.5 block font-mono text-[10px] uppercase tracking-[0.1em] text-muted">{t('lineupFormer')}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}
        </>
    )
}
