'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { ArrowRight, Eye, X } from 'lucide-react'

export type MembroRapido = {
    slug: string
    nome: string
    hangul?: string | null
    foto?: string | null
    /** Já formatados no servidor; o que não há não aparece. */
    idade?: string | null
    nascimento?: string | null
    posicao?: string | null
}

type Textos = { abrir: string; idade: string; nascimento: string; noGrupo: string; ficha: string; fechar: string }

/**
 * "Ver rápido" de um integrante (2026-12-05): o essencial sem sair da página. O toque na foto continua
 * levando à ficha; isto é um botão à parte, para não perder visitas. Sobe de baixo no celular.
 */
export function VerRapido({ membro, textos, className, children }: { membro: MembroRapido; textos: Textos; className: string; children?: React.ReactNode }) {
    const [aberto, setAberto] = useState(false)
    const fechar = useRef<HTMLButtonElement>(null)
    const gatilho = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        if (!aberto) return
        const botao = gatilho.current
        fechar.current?.focus()
        const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false) }
        window.addEventListener('keydown', esc)
        return () => {
            window.removeEventListener('keydown', esc)
            botao?.focus()
        }
    }, [aberto])

    const linhas = ([[textos.idade, membro.idade], [textos.nascimento, membro.nascimento], [textos.noGrupo, membro.posicao]] as const).filter(([, v]) => v)

    return (
        <>
            <button ref={gatilho} type="button" onClick={() => setAberto(true)} aria-haspopup="dialog" aria-label={`${textos.abrir}: ${membro.nome}`} data-ver-rapido={membro.slug} className={className}>
                {children ?? <><Eye size={14} aria-hidden /> {textos.abrir}</>}
            </button>
            {aberto && createPortal(
                <div className="fixed inset-0 z-9999 flex items-end justify-center sm:items-center sm:p-4">
                    <button type="button" aria-label={textos.fechar} tabIndex={-1} onClick={() => setAberto(false)} className="absolute inset-0 cursor-default bg-black/50" />
                    {/* O respiro de baixo no celular deixa o botão acima do anúncio âncora. */}
                    <div role="dialog" aria-modal="true" aria-label={membro.nome} className="relative w-full max-w-lg rounded-t-3xl bg-background p-5 pb-24 shadow-2xl sm:rounded-2xl sm:pb-5">
                        <button ref={fechar} type="button" onClick={() => setAberto(false)} aria-label={textos.fechar} className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-foreground">
                            <X size={18} />
                        </button>
                        <div className="flex gap-4">
                            {membro.foto && (
                                <span className="relative h-40 w-32 shrink-0 overflow-hidden rounded-xl bg-surface">
                                    <Image src={membro.foto} alt={membro.nome} fill sizes="128px" className="object-cover object-top" />
                                </span>
                            )}
                            <div className="min-w-0 flex-1">
                                <p className="pr-8 font-[family-name:var(--font-playfair)] text-[24px] font-bold leading-tight text-foreground">{membro.nome}</p>
                                {membro.hangul && <p className="text-[13px] text-muted">{membro.hangul}</p>}
                                <dl className="mt-3 space-y-2 text-[13px]">
                                    {linhas.map(([rotulo, valor]) => (
                                        <div key={rotulo}>
                                            <dt className="text-muted">{rotulo}</dt>
                                            <dd className="font-bold text-foreground">{valor}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                        </div>
                        <Link href={`/artists/${membro.slug}`} className="mt-4 flex h-11 items-center justify-center gap-1.5 rounded-[10px] bg-accent-a11y text-[14px] font-bold text-white hover:brightness-110">
                            {textos.ficha} <ArrowRight size={16} aria-hidden />
                        </Link>
                    </div>
                </div>,
                document.body,
            )}
        </>
    )
}
