import type { Ficha } from './modelo'
import { COL } from './comum'

/** Seção da ficha do grupo: Leitura. */
export function SecaoLeitura({ f }: { f: Ficha }) {
    const { nodes, relatedGroups, relatedPosts } = f
    return (
        <>
            {relatedPosts.length > 0 && (
                <section id="ler" className="scroll-mt-28 border-t border-border py-10 sm:py-12">
                    <div className={COL}>{nodes.artigos}</div>
                </section>
            )}

            {relatedGroups.length > 0 && (
                <section className="border-t border-border py-10 sm:py-12">
                    <div className={COL}>{nodes.relacionados}</div>
                </section>
            )}
        </>
    )
}
