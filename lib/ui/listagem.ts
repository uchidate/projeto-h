/** Botão de filtro das listagens: o mesmo desenho em grupos, artistas, produções e artigos. */
export const chipListagem = (ativo: boolean) =>
    `touch-target flex h-9 shrink-0 items-center rounded-full border px-4 text-[13px] font-bold transition-colors ${ativo ? 'border-accent bg-accent text-white' : 'border-border-strong bg-surface text-foreground hover:border-accent/60'}`

/** Botão de filtro menor, para a segunda linha de filtros (geração, status, faixa de preço, tipo do guia): mesma família do chip da listagem, em 32 px. */
export const chipCompacto = (ativo: boolean) =>
    `flex h-8 shrink-0 items-center whitespace-nowrap rounded-full border px-3 text-[12px] font-bold transition-colors ${ativo ? 'border-foreground bg-foreground text-background' : 'border-border-strong text-foreground hover:border-accent/60'}`

/** Marcador de seção, como nos portais: o traço rosa antes do título, igual em todas as listagens. */
export const marcaSecao = "flex items-center gap-2.5 before:h-[0.85em] before:w-1 before:shrink-0 before:rounded-full before:bg-accent before:content-['']"

/** Pílula de filtro das abas da ficha do artista (Na tela, Em música): base comum e estado ativo/inativo. */
export const PILULA_FILTRO = 'min-h-9 whitespace-nowrap rounded-full border px-3.5 text-[12.5px] font-bold transition-colors'
export const pilulaFiltro = (ativo: boolean) =>
    `${PILULA_FILTRO} ${ativo ? 'border-foreground bg-foreground text-[var(--color-bg)]' : 'border-border text-muted'}`

/** Aba sublinhada das listagens (Grupos, Produções, Blog): texto com traço de cor embaixo da ativa. */
export const abaListagem = (ativa: boolean) =>
    `flex h-11 shrink-0 items-center border-b-2 text-[14px] font-semibold transition-colors ${ativa ? 'border-accent text-accent' : 'border-transparent text-foreground-subtle hover:text-foreground'}`

/**
 * Endereço de uma listagem com filtros: `base?a=1&b=2`. Só entram os valores preenchidos, na ordem
 * recebida (a ordem é o endereço que o Google vê, então cada página escolhe a sua), e `page` só
 * quando não é a primeira. Quem tem valor padrão (ex.: ordem "trending") passa `undefined` nele.
 */
export function hrefDaListagem(base: string, filtros: ReadonlyArray<readonly [string, string | undefined]>, page?: string): string {
    const params = new URLSearchParams()
    for (const [nome, valor] of filtros) if (valor) params.set(nome, valor)
    if (page && page !== '1') params.set('page', page)
    const qs = params.toString()
    return `${base}${qs ? `?${qs}` : ''}`
}
