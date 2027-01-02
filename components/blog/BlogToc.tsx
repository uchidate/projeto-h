'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import { tempoRestante, useGuiaDeLeitura, type Titulo } from '@/components/blog/guiaDeLeitura'
import { useTranslations } from 'next-intl'

const WINDOW = 5 // passos visíveis de uma vez, quando a lista é longa
const LISTA_INTEIRA_ATE = 8 // até aqui mostra tudo: uma lista parada não se mexe sob o cursor

/**
 * Guia de leitura do artigo (2026-12-05): onde estou, o que vem e quanto falta. Passos numerados (lidos com ✓),
 * avanço dentro da seção atual e do texto todo; "Referências" vira atalho no rodapé, fora dos passos.
 */
export function BlogToc({ headings, minutos, aoEscolher }: { headings: Titulo[]; minutos?: number; aoEscolher?: () => void }) {
    const ta = useTranslations('client.acessibilidade')
    const { passos, referencias, atual, secao, total } = useGuiaDeLeitura(headings)
    // Com o mouse sobre o índice a janela não desliza: a seção ativa muda durante a rolagem e a lista se moveria sob o cursor.
    const [congelado, setCongelado] = useState<number | null>(null)

    if (headings.length < 2 || passos.length < 2) return null

    const quantos = passos.length
    const tamanho = quantos <= LISTA_INTEIRA_ATE ? quantos : WINDOW
    const inicioNatural = Math.max(0, Math.min(quantos, Math.max(0, atual - Math.floor(tamanho / 2)) + tamanho) - tamanho)
    const inicio = congelado ?? inicioNatural
    const fim = Math.min(quantos, inicio + tamanho)
    const abaixo = quantos - fim
    const tempo = tempoRestante(minutos, total)
    // Número só das seções principais; subseção (H3) fica recuada, com um ponto.
    const numeros = passos.map((p, i) => p.level === 3 ? null : passos.slice(0, i + 1).filter(x => x.level !== 3).length)
    const contador = 'block py-1 pl-9 text-[11px] font-semibold text-muted hover:text-foreground'

    return (
        <nav aria-label={ta('nesteArtigo')} onMouseEnter={() => setCongelado(inicioNatural)} onMouseLeave={() => setCongelado(null)} onFocus={() => setCongelado(inicioNatural)} onBlur={() => setCongelado(null)}>
            <div className="flex items-baseline justify-between gap-3">
                <p className="font-[family-name:var(--font-playfair)] text-[18px] font-bold leading-tight text-foreground">Neste artigo</p>
                {tempo && <span className="shrink-0 text-[12px] font-semibold text-muted">{tempo}</span>}
            </div>
            <div className="mb-2.5 mt-2 h-1 rounded-full bg-border/50" role="progressbar" aria-label={ta('progressoLeitura')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(total * 100)}>
                <div className="h-full rounded-full bg-accent transition-[width] duration-150" style={{ width: `${Math.round(total * 100)}%` }} />
            </div>

            {inicio > 0 && <a href={`#${passos[0].id}`} onClick={aoEscolher} className={contador}>{inicio} {inicio === 1 ? 'seção acima' : 'seções acima'}</a>}
            <ol>
                {passos.slice(inicio, fim).map((p, i) => {
                    const n = inicio + i
                    const aqui = n === atual
                    const lido = n < atual || total >= 0.97
                    const bola = lido
                        ? 'border-foreground bg-foreground text-background'
                        : aqui ? 'border-accent-a11y bg-accent-a11y text-white' : 'border-border-strong text-muted'
                    return (
                        <li key={p.id} className={`relative ${p.level === 3 ? 'pl-4' : ''} [&+li]:before:absolute [&+li]:before:-top-1.5 [&+li]:before:left-[11px] [&+li]:before:h-3 [&+li]:before:w-0.5 [&+li]:before:bg-border/60`}>
                            <a href={`#${p.id}`} onClick={aoEscolher} aria-current={aqui ? 'step' : undefined} className="group flex gap-2.5 py-2">
                                <span aria-hidden className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-black ${bola}`}>
                                    {lido ? <Check size={13} strokeWidth={3} /> : numeros[n] ?? '·'}
                                </span>
                                <span className="min-w-0 flex-1 pt-0.5">
                                    <span className={`block text-[13.5px] leading-snug transition-colors group-hover:text-accent ${aqui ? 'font-extrabold text-foreground' : lido ? 'font-semibold text-muted' : 'font-semibold text-foreground-subtle'}`}>{p.text}</span>
                                    {aqui && !lido && (
                                        <span aria-hidden className="mt-1.5 block h-[3px] rounded-full bg-accent/20"><span className="block h-full rounded-full bg-accent" style={{ width: `${Math.round(secao * 100)}%` }} /></span>
                                    )}
                                </span>
                            </a>
                        </li>
                    )
                })}
            </ol>
            {abaixo > 0 && <a href={`#${passos[quantos - 1].id}`} onClick={aoEscolher} className={contador}>{abaixo} {abaixo === 1 ? 'seção abaixo' : 'seções abaixo'}</a>}

            {referencias && (
                <a href={`#${referencias.id}`} onClick={aoEscolher} className="mt-2 flex justify-between border-t border-border/60 pt-2.5 text-[12px] font-semibold text-muted hover:text-foreground">
                    <span>{referencias.text}</span><span aria-hidden>↓</span>
                </a>
            )}
        </nav>
    )
}
