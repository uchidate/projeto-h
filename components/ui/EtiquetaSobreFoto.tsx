import type { ReactNode } from 'react'

const BASE = 'border backdrop-blur-xs'
const VARIANTES = {
    /** Rótulo curto em caixa-alta e fonte mono: tipo de agência, classificação, "comece por aqui", origem. */
    rotulo: 'border-white/25 bg-black/45 px-2.5 py-1 font-mono text-[10px] font-black uppercase tracking-[0.12em] text-white',
    /** Nome em texto corrido: plataformas onde assistir, atores em destaque. */
    nome: 'border-white/35 bg-black/35 px-2.5 py-1 text-[12px] font-bold text-white',
} as const

interface Props {
    variante?: keyof typeof VARIANTES
    /** Com `href` vira link (ex.: "onde assistir"). */
    href?: string
    title?: string
    /** Posição e ajustes da página (`absolute left-3 top-3`, ícone com `inline-flex gap-1`, hover). */
    className?: string
    children: ReactNode
}

/** Etiqueta sobre foto ou fundo escuro (heróis, cartões de agência, destaques da home): uma só caixa translúcida, duas variantes. */
export function EtiquetaSobreFoto({ variante = 'rotulo', href, title, className = '', children }: Props) {
    const classe = `${BASE} ${VARIANTES[variante]} ${className}`.trim()
    return href
        ? <a href={href} title={title} data-etiqueta={variante} className={classe}>{children}</a>
        : <span title={title} data-etiqueta={variante} className={classe}>{children}</span>
}
