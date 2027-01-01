import { SHORTCUTS } from './comum'

/** Sem consulta: os atalhos de navegação rápida. */
export function AtalhosDeBusca({ handleSelect }: { handleSelect: (href: string) => void }) {
    return (
    /* Atalhos quando sem query — reduz zero-state friction */
    <div className="p-4">
        <p className="mb-3 text-[11px] font-black uppercase tracking-widest text-muted">Acesso rápido</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SHORTCUTS.map(s => (
                <button
                    key={s.href}
                    type="button"
                    onClick={() => handleSelect(s.href)}
                    className="flex items-center gap-2 border border-border bg-surface px-3 py-2.5 text-[13px] font-semibold text-foreground-subtle transition-colors hover:border-accent hover:bg-accent/5 hover:text-foreground"
                >
                    <span className="text-accent">{s.icon}</span>
                    {s.label}
                </button>
            ))}
        </div>
    </div>
    )
}
