import { TEMAS_DA_LOJA } from '@/components/loja/LojaFaixa'

/** Por categoria na /loja sem filtro: os mais clicados primeiro; o resto fica em "Ver todos" (a página chegava a ~31 mil px no celular). */
export const ITENS_POR_CATEGORIA = 12
/** No celular (2 colunas) a categoria abre com 6; os outros 6 só aparecem a partir de `sm`. */
export const ITENS_POR_CATEGORIA_CELULAR = 6
/** Grupos na faixa "Por grupo": só quem tem pelo menos este tanto de produto, para a página de destino não ficar rala. */
export const MINIMO_POR_GRUPO = 3

export const CABECALHO_DE_SECAO = 'mb-4 flex items-center justify-between gap-4'
export const TITULO_DE_SECAO = 'text-[20px] font-bold leading-tight tracking-[-0.01em]'
export const TITULO_DE_FILTRO = 'mb-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted'
export const CONTAGEM = 'text-[11.5px] font-medium text-muted'
export const CORES_DE_CATEGORIA = [TEMAS_DA_LOJA.rosa, TEMAS_DA_LOJA.azul, TEMAS_DA_LOJA.verde, TEMAS_DA_LOJA.roxo, TEMAS_DA_LOJA.laranja]
export const CORES_DE_PRECO: Record<string, string> = { ate30: TEMAS_DA_LOJA.verde, '30a80': TEMAS_DA_LOJA.azul, '80a200': TEMAS_DA_LOJA.roxo, mais200: TEMAS_DA_LOJA.noite }
export const GRADE = 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-4 xl:grid-cols-4'

/** Etiqueta que rola de lado no celular e linha da coluna de filtros no computador. */
export const filtro = (ativo: boolean) => `flex shrink-0 items-center justify-between gap-2 whitespace-nowrap border px-3.5 py-2 text-[13px] font-semibold transition-colors lg:rounded-md lg:border-0 lg:px-3 lg:py-1 lg:text-[13.5px] lg:leading-5 ${
    ativo ? 'border-accent text-accent-a11y lg:bg-accent/10 lg:font-bold' : 'border-border-strong text-foreground hover:border-accent/50 hover:text-accent lg:hover:bg-accent/5'
}`
