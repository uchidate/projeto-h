import type { RefObject } from 'react'
import { Anton } from 'next/font/google'
import type { Capitulo } from '@/lib/movimento/paginas'

export const anton = Anton({ weight: '400', subsets: ['latin'], display: 'swap' })

type DoCapitulo = Capitulo & { numero: number; total: number }

/** Faixa de progresso por capítulo, "n de N · nome" e o atalho "Pular vídeo". A barra do capítulo atual é movida pelo filme (ref). */
export function CabecalhoDoCapitulo({ capitulo, barra }: { capitulo: DoCapitulo; barra: RefObject<HTMLDivElement | null> }) {
    return (
        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent px-4 pb-10 pt-3">
            <div aria-hidden className="flex gap-1">
                {Array.from({ length: capitulo.total }, (_, k) => (
                    <span key={k} className="block h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
                        {k < capitulo.numero - 1 && <span className="block h-full bg-white" />}
                        {k === capitulo.numero - 1 && <span ref={barra} className="block h-full w-full origin-left scale-x-0 bg-white" />}
                    </span>
                ))}
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-3">
                <p className="truncate text-[13px] font-bold [text-shadow:0_1px_8px_rgba(0,0,0,.6)]">{capitulo.numero} de {capitulo.total} · {capitulo.nome}</p>
                <a href={`#cap-${capitulo.numero}-fim`} className="shrink-0 rounded-full bg-black/45 px-3.5 py-1.5 text-[12px] font-bold text-white backdrop-blur">Pular vídeo ↓</a>
            </div>
        </div>
    )
}

/** Nome grande do capítulo sobre o vídeo; o filme controla a opacidade pelo ref. */
export function NomeDoCapitulo({ capitulo, nome }: { capitulo: DoCapitulo; nome: RefObject<HTMLDivElement | null> }) {
    return (
        <div ref={nome} className="pointer-events-none absolute bottom-[9vh] left-[7vw] right-[7vw] [text-shadow:0_2px_24px_rgba(0,0,0,.75)]">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#ffd9a8]">{capitulo.obra}</p>
            <h2 className={`${anton.className} mt-2 text-[clamp(60px,18vw,128px)] uppercase leading-[0.95] text-white`}>
                {capitulo.nome.split(' ').map((parte, k) => <span key={k} className="block whitespace-nowrap">{parte} </span>)}
            </h2>
            <p className="mt-3 font-serif text-[clamp(19px,4.6vw,28px)] italic leading-snug">{capitulo.chamada}</p>
        </div>
    )
}

/** Tela de espera enquanto os quadros baixam (progresso de 0 a 1). */
export function Carregando({ progresso }: { progresso: number }) {
    return (
        <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3.5 bg-[#0b0908] text-[12px] tracking-[0.25em]">
            <span>CARREGANDO</span>
            <span aria-hidden className="block h-0.5 w-[180px] bg-white/15">
                <span className="block h-full bg-[#ffb27a]" style={{ width: `${progresso * 100}%` }} />
            </span>
        </div>
    )
}
