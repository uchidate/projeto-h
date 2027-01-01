import type { Hub } from './modelo'

/** Seção do guia: Sobre. */
export function SecaoSobre({ f }: { f: Hub }) {
    const { hub } = f
    return (
        <>
        {hub.whatYouWillFind && (
            <div className="order-1 border-l-2 border-accent pl-4 py-1">
                <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-accent mb-1">O que você vai encontrar</p>
                <p className="text-sm leading-7 text-muted">{hub.whatYouWillFind}</p>
            </div>
        )}
        </>
    )
}
