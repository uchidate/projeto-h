import type { Marca, Marcas } from '@/lib/obras/marcadas'
import type { ObraNaTela } from '@/lib/artists/naTela'

const BOTAO = 'inline-flex min-h-10 items-center justify-center gap-1 whitespace-nowrap border px-3 text-[12px] font-extrabold transition-colors'

/** Botões "Já vi" e "Quero ver" de uma obra; o estado fica no aparelho (lib/obras/marcadas). */
export function Marcadores({ obra, marcas, marcar, claro, accent, vi, quero }: {
    obra: ObraNaTela
    marcas: Marcas
    marcar: (slug: string, marca: Marca) => void
    claro: boolean
    accent: string
    vi: string
    quero: string
}) {
    return (
        <div className="contents">
            {([['vi', `✓ ${vi}`], ['quero', `＋ ${quero}`]] as const).map(([marca, texto]) => {
                const ligado = marcas[obra.slug] === marca
                return (
                    <button key={marca} type="button" aria-pressed={ligado} aria-label={`${texto.slice(2)}: ${obra.titulo}`} onClick={() => marcar(obra.slug, marca)}
                        className={`${BOTAO} ${ligado ? 'text-[#0d0b0f]' : claro ? 'border-white/50 text-white' : 'border-border-strong'}`}
                        style={ligado ? { background: accent, borderColor: accent } : undefined}>
                        {texto}
                    </button>
                )
            })}
        </div>
    )
}
