import type { Ficha } from './modelo'
import { H2, COL } from './comum'

/** Seção da ficha do grupo: Fandom. */
export function SecaoFandom({ f }: { f: Ficha }) {
    const { acf, nodes, t, temFandom } = f
    return (
        <>
            {temFandom && (
                <section id="fandom" className="scroll-mt-28 border-t border-border py-10 sm:py-12">
                    <div className={`${COL} space-y-8`}>
                        <h2 className={H2}>{acf.fandom_name ? t('fandom', { fandom: acf.fandom_name }) : t('fandomPlain')}</h2>
                        {nodes.votacao}
                        {nodes.identidade}
                    </div>
                </section>
            )}
        </>
    )
}
