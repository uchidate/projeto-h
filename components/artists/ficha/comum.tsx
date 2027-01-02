import type { ReactNode } from 'react'
import { ADSENSE } from '@/lib/config/ads'
import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import type { WPProduction } from '@/lib/wordpress/types'

export const anoDe = (p: WPProduction) => p.acf?.year ?? (parseInt((p.acf?.release_date ?? p.date ?? '').slice(0, 4)) || 0)
export const nota = (p: WPProduction) => p.acf?.rating ?? 0
export const anosDoPeriodo = (periodo: string) => (periodo.match(/\d{4}/g) ?? []).map(Number)

// A proposta usa o rosa da marca em toda ficha, não a cor de destaque de cada artista.
export const ROSA = 'var(--color-accent)'
export const KICKER = 'font-mono text-[11px] font-black uppercase tracking-[0.14em]'
export const SERIF = 'font-[family-name:var(--font-playfair)]'
export const H2 = `${SERIF} text-[28px] font-bold leading-[1.05] sm:text-[38px]`
export const COL = 'page-wrap'
export const BOTAO = 'touch-target mt-6 inline-flex h-11 items-center border px-5 text-[14px] font-bold hover:bg-accent/10'

export function Sec({ id, kicker, title, children, className = '' }: { id?: string; kicker: string; title: string; children: ReactNode; className?: string }) {
    return (
        <section id={id} className={`scroll-mt-28 border-t border-border py-12 sm:py-[72px] ${className}`}>
            <div className={COL}>
                <p className={`${KICKER} text-muted`}>{kicker}</p>
                <h2 className={`mt-2 ${H2}`}>{title}</h2>
                <div className="mt-6 sm:mt-8">{children}</div>
            </div>
        </section>
    )
}

export function Anuncio({ placement }: { placement: string }) {
    const slot = ADSENSE.slots.inline
    if (!slot) return null
    return <div className={`${COL} py-4`}><AdSlotInline slot={slot} layout="content" analyticsPlacement={placement} /></div>
}

/** Reparte os capítulos em até três fases seguidas, com tamanhos o mais parecidos possível. */
export function fasesDe<T>(itens: T[]): T[][] {
    const n = Math.min(3, itens.length)
    const fases: T[][] = []
    let inicio = 0
    for (let i = 0; i < n; i++) {
        const tamanho = Math.ceil((itens.length - inicio) / (n - i))
        fases.push(itens.slice(inicio, inicio + tamanho))
        inicio += tamanho
    }
    return fases
}
