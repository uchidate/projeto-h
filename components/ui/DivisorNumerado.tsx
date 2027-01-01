interface Props {
    /** Número do capítulo; aparece como "01 · Título". */
    n: number
    titulo: string
    /** Frase curta à direita no computador. */
    sub: string
    cor: string
    /** Âncora do capítulo (ganha margem de rolagem para não ficar sob o topo fixo). */
    id?: string
    /** Marca para testes e análises (`data-capitulo`). */
    chave?: string
    /**
     * No celular o divisor vira um cabeçalho serifado com a frase embaixo e uma barra lateral colorida, sem número
     * (o desenho da home). Desligado, o mesmo divisor numerado serve nos dois tamanhos.
     */
    cabecalhoNoCelular?: boolean
}

/**
 * Divisor numerado entre os grandes grupos de uma página: quadrado colorido, "01 · TÍTULO", um traço que preenche a
 * linha e a frase curta à direita. Um só para a home, a Cultura 101 e o índice de guias.
 */
export function DivisorNumerado({ n, titulo, sub, cor, id, chave, cabecalhoNoCelular = false }: Props) {
    const c = cabecalhoNoCelular
    return (
        <div id={id} data-capitulo={chave} className={c ? 'flex items-center gap-3 max-lg:items-stretch max-lg:pt-3' : 'flex scroll-mt-24 items-center gap-3'}>
            <span aria-hidden className={c ? 'h-3 w-3 shrink-0 max-lg:h-auto max-lg:w-1.5 max-lg:rounded-full' : 'h-3 w-3 shrink-0'} style={{ backgroundColor: cor }} />
            {/* No celular da home, sem numeração: o mesmo cabeçalho em todos os blocos, com o que há ali. */}
            <h2 className={`whitespace-nowrap font-mono text-[11px] font-black uppercase tracking-[0.18em] text-foreground${c ? ' max-lg:hidden' : ''}`}>{`0${n} · ${titulo}`}</h2>
            {c && (
                <div className="min-w-0 lg:hidden">
                    <h2 className="font-serif text-[24px] font-bold leading-tight tracking-[-0.02em] text-foreground first-letter:uppercase">{titulo}</h2>
                    <p className="text-[12px] leading-snug text-muted">{sub}</p>
                </div>
            )}
            <span aria-hidden className={`h-0.5 min-w-4 flex-1 opacity-35${c ? ' max-lg:hidden' : ''}`} style={{ backgroundColor: cor }} />
            <span className="hidden whitespace-nowrap text-[12px] text-muted lg:block">{sub}</span>
        </div>
    )
}
