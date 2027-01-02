import { CORES_DA_LOJA } from '@/lib/loja/cores'

const TAMANHOS = {
    /** Miniatura de lista lateral. */
    xs: 'px-1 py-0.5 text-[9px]',
    /** Foto de cartão compacto. */
    sm: 'px-1.5 py-0.5 text-[10px]',
    /** Ao lado do preço. */
    md: 'rounded px-1.5 py-0.5 text-[11px]',
    /** Foto larga de destaque. */
    lg: 'px-2.5 py-1 text-[12px]',
} as const

/** `destaque`: cor de destaque do site (faixas da loja). `contraste`: mono, preto no claro e branco no escuro (cartão padrão). `vitrine`: vermelho de oferta (cartão de vitrine). */
const TONS = {
    destaque: 'bg-accent text-white',
    contraste: 'bg-foreground font-mono text-background',
    vitrine: 'rounded-sm leading-none text-white',
} as const

/** Selo "-X%" da loja: um só componente, em quatro tamanhos e três tons. Posição e ajustes vêm de quem usa (`className`). */
export function SeloDesconto({ percentual, tamanho = 'sm', tom = 'destaque', className = '' }: { percentual: number; tamanho?: keyof typeof TAMANHOS; tom?: keyof typeof TONS; className?: string }) {
    return (
        <span style={tom === 'vitrine' ? { backgroundColor: CORES_DA_LOJA.desconto } : undefined}
            className={`font-black tabular-nums ${TAMANHOS[tamanho]} ${TONS[tom]} ${className}`.trim()}>
            -{percentual}%
        </span>
    )
}
