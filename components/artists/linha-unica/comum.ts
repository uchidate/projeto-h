import { PILULA_FILTRO } from '@/lib/ui/listagem'
import type { Faixa } from '@/lib/artists/linhaUnica'

export const COR: Record<Faixa, string> = { grupo: '#8b6dff', solo: '#e0257f', tela: '#12a594' }
export const ERAS = ['#7a1743', '#2b1d52', '#0d3f3a', '#4a2410']
export const ANOS_INICIAIS = 4
export const POR_ANO = 6
/** Mesma pílula das abas Na tela / Em música (lib/ui/listagem), em flex para caber ícone e texto. */
export const PILULA = `flex shrink-0 items-center gap-1.5 ${PILULA_FILTRO}`
export const BOTAO = 'flex h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-lg border px-2 text-[11.5px] font-black'
export const NOME_DO_TIPO = { ALBUM: 'album', EP: 'ep', SINGLE: 'single', COMPILATION: 'coletanea' } as const
