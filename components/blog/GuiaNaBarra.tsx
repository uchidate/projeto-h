'use client'

import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { BlogToc } from '@/components/blog/BlogToc'
import { useGuiaDeLeitura, type Titulo } from '@/components/blog/guiaDeLeitura'
import { useTranslations } from 'next-intl'

/**
 * No celular, o miolo da barra de leitura mostra a seção em que se está ("2 · Europa passa… 2/3") e abre o guia.
 * Antes da primeira seção mostra o título do artigo, como era.
 */
export function GuiaNaBarra({ headings, minutos, titulo }: { headings: Titulo[]; minutos?: number; titulo: string }) {
    const ta = useTranslations('client.acessibilidade')
    const { passos, atual } = useGuiaDeLeitura(headings)
    const [aberto, setAberto] = useState(false)

    useEffect(() => {
        if (!aberto) return
        const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false) }
        window.addEventListener('keydown', esc)
        return () => window.removeEventListener('keydown', esc)
    }, [aberto])

    if (passos.length < 2 || atual < 0) return <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-foreground">{titulo}</span>

    return (
        <>
            <button type="button" onClick={() => setAberto(v => !v)} aria-expanded={aberto} className="touch-target flex min-w-0 flex-1 items-center gap-2 text-left">
                <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-a11y text-[11px] font-black text-white">{atual + 1}</span>
                <span className="min-w-0 flex-1 truncate text-[12.5px] font-extrabold text-foreground">{passos[atual].text}</span>
                <span className="flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-muted">{atual + 1}/{passos.length}<ChevronDown size={13} className={aberto ? 'rotate-180' : ''} aria-hidden /></span>
            </button>
            {aberto && (
                <>
                    <button type="button" aria-label={ta('fecharIndice')} onClick={() => setAberto(false)} className="absolute inset-x-0 top-full h-[100dvh] cursor-default bg-black/45" />
                    <div className="absolute inset-x-0 top-full max-h-[65dvh] overflow-y-auto overscroll-contain rounded-b-2xl border-t border-border bg-background p-4 shadow-xl">
                        <BlogToc headings={headings} minutos={minutos} aoEscolher={() => setAberto(false)} />
                    </div>
                </>
            )}
        </>
    )
}
