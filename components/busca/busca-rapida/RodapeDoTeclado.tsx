import { Command } from 'lucide-react'

/** Instruções de teclado. */
export function RodapeDoTeclado() {
    return (
    <div className="hidden sm:flex items-center gap-4 border-t border-border px-4 py-2.5 text-[11px] text-muted">
        <span className="flex items-center gap-1">
            <kbd className="rounded-sm border border-border bg-surface px-1 font-mono">↵</kbd> selecionar
        </span>
        <span className="flex items-center gap-1">
            <kbd className="rounded-sm border border-border bg-surface px-1 font-mono">ESC</kbd> fechar
        </span>
        <span className="ml-auto flex items-center gap-1">
            <Command size={10} />
            <kbd className="rounded-sm border border-border bg-surface px-1 font-mono">K</kbd>
            abre/fecha
        </span>
    </div>
    )
}
