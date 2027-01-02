import type { ReactNode } from 'react'

export type NumberedListItem = { key: string; content: ReactNode }

export function NumberedList({ items, className = '' }: { items: NumberedListItem[]; className?: string }) {
    if (items.length === 0) return null
    return (
        <ol className={`space-y-2 ${className}`}>
            {items.map((item, index) => (
                <li key={item.key} className="grid grid-cols-[30px_minmax(0,1fr)] gap-3 border border-border bg-surface p-5">
                    <span aria-hidden="true" className="pt-0.5 font-mono text-sz-10 font-black text-foreground">{index + 1}</span>
                    <div className="text-sz-14 leading-relaxed text-foreground/75 sm:text-sz-15">{item.content}</div>
                </li>
            ))}
        </ol>
    )
}
