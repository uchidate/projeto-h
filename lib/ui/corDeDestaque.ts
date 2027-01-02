import type { CSSProperties } from 'react'

/**
 * Cor de destaque da entidade (artista, grupo, agência) como variável CSS `--ac`.
 * O elemento raiz do bloco recebe `style={comDestaque(accent)}` e os filhos usam
 * `text-(--ac)`, `border-(--ac)` ou `bg-(--ac)`, em vez de repetir `style={{ color: accent }}`.
 */
export const comDestaque = (accent: string): CSSProperties => ({ '--ac': accent }) as CSSProperties
