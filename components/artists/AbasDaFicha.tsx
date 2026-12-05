'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import type { Aba } from '@/lib/artists/abas'

const Quantos = ({ n, ativo }: { n?: number; ativo?: boolean }) => n
    ? <span className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-black tabular-nums ${ativo ? 'bg-accent-a11y text-white' : 'bg-surface text-muted'}`}>{n}</span>
    : null

/** Miolo da barra de leitura no celular: onde se está e, ao toque, a lista do que a ficha tem. */
export function AbasDaFicha({ abas, titulo }: { abas: Aba[]; titulo: string }) {
    const [atual, setAtual] = useState(abas[0]?.href ?? '')
    const [aberto, setAberto] = useState(false)

    useEffect(() => {
        let quadro = 0
        const medir = () => {
            quadro = 0
            // a última seção cujo topo já passou da linha de leitura
            let achada = abas[0]?.href ?? ''
            for (const a of abas) {
                const el = document.getElementById(a.href.slice(1))
                if (el && el.getBoundingClientRect().top <= 180) achada = a.href
            }
            setAtual(achada)
        }
        const aoRolar = () => { if (!quadro) quadro = requestAnimationFrame(medir) }
        medir()
        window.addEventListener('scroll', aoRolar, { passive: true })
        return () => {
            window.removeEventListener('scroll', aoRolar)
            if (quadro) cancelAnimationFrame(quadro)
        }
    }, [abas])

    useEffect(() => {
        if (!aberto) return
        const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false) }
        window.addEventListener('keydown', esc)
        return () => window.removeEventListener('keydown', esc)
    }, [aberto])

    const aqui = abas.find(a => a.href === atual) ?? abas[0]
    if (!aqui) return null

    return (
        <>
            <button type="button" onClick={() => setAberto(v => !v)} aria-expanded={aberto} className="touch-target flex min-w-0 flex-1 items-center gap-2 text-left">
                <span className="min-w-0 truncate text-[14px] font-extrabold text-foreground">{aqui.label}</span>
                <Quantos n={aqui.quantos} />
                <ChevronDown size={14} className={`ml-auto shrink-0 text-muted ${aberto ? 'rotate-180' : ''}`} aria-hidden />
            </button>
            {aberto && (
                <>
                    <button type="button" aria-label="×" tabIndex={-1} onClick={() => setAberto(false)} className="absolute inset-x-0 top-full h-[100dvh] cursor-default bg-black/45" />
                    <nav aria-label={titulo} className="absolute inset-x-0 top-full max-h-[65dvh] overflow-y-auto rounded-b-2xl border-t border-border bg-background px-4 pb-3 pt-3 shadow-xl">
                        <p className="mb-1 font-[family-name:var(--font-playfair)] text-[17px] font-bold">{titulo}</p>
                        <ul>
                            {abas.map(a => (
                                <li key={a.href}>
                                    <a href={a.href} onClick={() => setAberto(false)} aria-current={a.href === aqui.href ? 'true' : undefined}
                                        className={`flex h-12 items-center gap-2 border-b border-border/60 text-[14px] font-bold ${a.href === aqui.href ? 'text-accent-a11y' : 'text-foreground-subtle'}`}>
                                        <span className="min-w-0 flex-1 truncate">{a.label}</span>
                                        <Quantos n={a.quantos} ativo={a.href === aqui.href} />
                                        <ChevronRight size={16} className="shrink-0 text-muted" aria-hidden />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </>
            )}
        </>
    )
}
