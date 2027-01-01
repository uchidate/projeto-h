import { formatDateTime } from '@/lib/utils'

interface Props {
    assinatura: string
    coluna: boolean
    date: string
    /** Só aparece quando o texto foi atualizado depois da publicação. */
    modified?: string | null
    wasUpdated: boolean
}

/** Fim da página: quem assina, se é coluna de opinião e quando foi publicado ou atualizado. O `id` é a parada do "próxima matéria". */
export function CaixaDoAutor({ assinatura, coluna, date, modified, wasUpdated }: Props) {
    return (
        <div id="blog-suggested-stop" className="mt-10 flex items-start gap-4 rounded-md border border-border bg-surface p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-foreground text-[15px] font-black text-background">
                {assinatura.charAt(0)}
            </div>
            <div className="min-w-0">
                <p className="font-mono text-[10px] font-black uppercase tracking-[0.12em] text-muted mb-0.5">Escrito por</p>
                <p className="font-bold text-foreground text-[14px]">{assinatura}</p>
                {coluna && <p className="text-[12px] text-muted mt-0.5">Coluna: texto de opinião.</p>}
                <p className="text-[12px] text-muted mt-0.5">Publicado em {formatDateTime(date)}{wasUpdated && modified ? ` · Atualizado em ${formatDateTime(modified)}` : ''}</p>
            </div>
        </div>
    )
}
