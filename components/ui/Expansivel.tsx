import type { CSSProperties, ReactNode } from 'react'

interface Props {
    /** Conteúdo do resumo (o que se vê com o bloco fechado). */
    resumo: ReactNode
    /** Troca o resumo quando o bloco está aberto ("ver mais" → "ver menos"). */
    resumoAberto?: ReactNode
    children: ReactNode
    id?: string
    /** Classes do `<details>` (margem, âncora). */
    className?: string
    /** Classes do `<summary>` (botão, link de texto). O cursor de mão já vem do componente. */
    resumoClassName?: string
    style?: CSSProperties
}

/**
 * Bloco que abre e fecha usando `<details>` nativo, sem JavaScript: o conteúdo
 * escondido continua no HTML, então os links dele seguem rastreáveis.
 * Vale para o botão "ver ficha completa" e para o link "ver mais / ver menos".
 */
export function Expansivel({ resumo, resumoAberto, children, id, className = '', resumoClassName = '', style }: Props) {
    return (
        <details id={id} className={`group/mais ${className}`.trim()} style={style}>
            <summary className={`cursor-pointer ${resumoClassName}`.trim()}>
                {resumoAberto ? (
                    <>
                        <span className="group-open/mais:hidden">{resumo}</span>
                        <span className="hidden group-open/mais:inline">{resumoAberto}</span>
                    </>
                ) : resumo}
            </summary>
            {children}
        </details>
    )
}
