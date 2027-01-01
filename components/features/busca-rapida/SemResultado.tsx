import Link from '@/components/i18n/LocalizedLink'
import type { useWPSearch } from '@/hooks/useWPSearch'

interface Props {
    query: string
    sugestoes: ReturnType<typeof useWPSearch>['sugestoes']
    close: () => void
}

/** Consulta sem resultado, com sugestões de por onde começar. */
export function SemResultado({ query, sugestoes, close }: Props) {
    return (
        <div className="px-4 py-10 text-center text-sm text-muted">
            Nenhum resultado para <strong className="text-foreground">&ldquo;{query}&rdquo;</strong>
            {sugestoes.length > 0 && (
                <div data-bloco="busca-sem-resultado" className="mt-6 text-left">
                    <p className="mb-2 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">Que tal começar por</p>
                    <div className="flex flex-wrap gap-2">
                        {sugestoes.map(s => (
                            <Link key={s.id} href={s.href} onClick={close}
                                className="border border-border bg-surface px-3 py-1.5 text-[13px] font-semibold text-foreground transition-colors hover:border-accent/60 hover:text-accent">
                                {s.title}
                                {s.subtitle && <span className="ml-1.5 text-[11px] font-normal text-muted">{s.subtitle}</span>}
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
