import type { Aba } from '@/lib/artists/abas'

/**
 * Barra de abas da ficha (artista e grupo): links para as seções da página, na mesma ordem dos blocos, com a primeira em destaque.
 * Opções por página: `tomAtivo` (texto normal ou na cor do destaque), `compacta` (altura menor), `mostrarQuantos` (contagem ao lado do nome) e `minimo` (quantas abas precisam existir para a barra aparecer).
 */
export function AbasDaFicha({ abas, accent, rotulo, tomAtivo = 'texto', compacta = false, mostrarQuantos = false, minimo = 1 }: {
    abas: Aba[]
    accent: string
    rotulo: string
    tomAtivo?: 'texto' | 'destaque'
    compacta?: boolean
    mostrarQuantos?: boolean
    minimo?: number
}) {
    if (abas.length < minimo) return null
    return (
        <nav aria-label={rotulo} className="border-y border-border bg-background">
            <ul className="page-wrap flex gap-8 overflow-x-auto">
                {abas.map((a, i) => (
                    <li key={a.href} className="shrink-0">
                        <a href={a.href} data-posicao={i + 1}
                            className={`flex items-center border-b-2 text-[14px] font-semibold ${compacta ? 'h-12 sm:h-[52px]' : 'h-14'}`}
                            style={i === 0 ? { borderColor: accent, color: tomAtivo === 'destaque' ? accent : 'var(--foreground)' } : { borderColor: 'transparent', color: 'var(--muted)' }}>
                            {a.label}
                            {mostrarQuantos && a.quantos ? <span className="ml-2 rounded-full bg-surface px-1.5 py-0.5 text-[11px] font-black tabular-nums text-muted">{a.quantos}</span> : null}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    )
}
