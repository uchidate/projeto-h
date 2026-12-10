'use client'
/* eslint-disable @next/next/no-img-element -- quadro do próprio vídeo, já no tamanho certo */

import { useEffect, useRef, useState } from 'react'
import Link from '@/components/i18n/LocalizedLink'
import type { Carta, Pergunta, Resultado } from '@/lib/movimento/paginas'

/** Foto tirada do vídeo: o endereço e o enquadramento que segue a pessoa num cartão em pé. */
export interface Foto { src: string; posicao: string }
const KICKER = 'font-mono text-[11px] font-black uppercase tracking-[0.14em] text-accent'
const TITULO = 'mt-2 font-serif text-[32px] font-bold leading-[1.05] sm:text-[48px]'

/** Toque e a carta gira: na frente a foto, no verso quem é a personagem. */
export function Cartas({ titulo, itens }: { titulo: string; itens: (Carta & { foto: Foto })[] }) {
    const [viradas, setViradas] = useState<number[]>([])
    return (
        <section data-bloco="especial-cartas" className="py-12 sm:py-20">
            <div className="page-wrap">
                <p className={KICKER}>Toque para virar</p>
                <h2 className={TITULO}>{titulo}</h2>
            </div>
            <ul className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[7vw] pb-4 [scrollbar-width:none] sm:justify-center sm:px-8">
                {itens.map((c, i) => {
                    const virada = viradas.includes(i)
                    return (
                        <li key={c.titulo} className="w-[68vw] max-w-[270px] shrink-0 snap-center [perspective:1100px]">
                            <button type="button" aria-pressed={virada} onClick={() => setViradas(v => virada ? v.filter(x => x !== i) : [...v, i])}
                                className={`relative block aspect-[2/3] w-full rounded-2xl shadow-xl transition-transform duration-700 [transform-style:preserve-3d] motion-reduce:transition-none ${virada ? '[transform:rotateY(180deg)]' : ''}`}>
                                <span className="absolute inset-0 overflow-hidden rounded-2xl bg-[#0b0908] [backface-visibility:hidden]">
                                    <img src={c.foto.src} alt="" loading="lazy" style={{ objectPosition: c.foto.posicao }} className="h-full w-full object-cover" />
                                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4 pt-12 text-left text-[20px] font-black leading-tight text-white">{c.frente}</span>
                                    <span aria-hidden className="absolute right-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[12px] text-white">↻</span>
                                </span>
                                <span className="absolute inset-0 flex flex-col justify-center rounded-2xl bg-gradient-to-br from-[#3a0f2c] to-[#0b0908] p-6 text-left text-white [backface-visibility:hidden] [transform:rotateY(180deg)]">
                                    <span className="font-serif text-[28px] font-bold leading-tight text-[#ffd9a8]">{c.titulo}</span>
                                    <span className="mt-3 text-[16px] leading-7">{c.texto}</span>
                                </span>
                            </button>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}

/** Três colunas de fotos que correm em sentidos opostos conforme a rolagem. */
export function Mosaico({ titulo, fotos }: { titulo?: string; fotos: Foto[] }) {
    const secao = useRef<HTMLElement>(null)
    const colunas = useRef<(HTMLDivElement | null)[]>([])
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        let pedido = 0
        const mover = () => {
            pedido = 0
            const r = secao.current!.getBoundingClientRect()
            // -1 quando o bloco está entrando por baixo, 1 quando está saindo por cima.
            const p = Math.max(-1, Math.min(1, (window.innerHeight / 2 - (r.top + r.height / 2)) / ((window.innerHeight + r.height) / 2)))
            colunas.current.forEach((c, i) => { if (c) c.style.transform = `translate3d(0, ${p * (i === 1 ? 130 : -130)}px, 0)` })
        }
        const acordar = () => { if (!pedido) pedido = requestAnimationFrame(mover) }
        mover()
        window.addEventListener('scroll', acordar, { passive: true })
        return () => { window.removeEventListener('scroll', acordar); cancelAnimationFrame(pedido) }
    }, [])
    return (
        <section ref={secao} data-bloco="especial-mosaico" className="relative h-[92svh] overflow-hidden bg-[#0b0908]">
            <div aria-hidden className="mx-auto grid h-full max-w-[900px] -rotate-6 scale-125 grid-cols-3 gap-2.5">
                {[0, 1, 2].map(col => (
                    <div key={col} ref={el => { colunas.current[col] = el }} className="flex flex-col justify-center gap-2.5 will-change-transform">
                        {fotos.filter((_, i) => i % 3 === col).map(f => <img key={f.src} src={f.src} alt="" loading="lazy" style={{ objectPosition: f.posicao }} className="aspect-[3/4] w-full rounded-xl object-cover" />)}
                    </div>
                ))}
            </div>
            {titulo && (
                <h2 className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 px-8 text-center font-serif text-[40px] font-bold leading-[1.05] text-white [text-shadow:0_2px_30px_rgba(0,0,0,.8)] sm:text-[72px]">{titulo}</h2>
            )}
        </section>
    )
}

/** A resposta que mais apareceu; no empate, a que foi escolhida por último. */
export function apurar(respostas: string[]): string {
    const conta = new Map<string, number>()
    respostas.forEach(r => conta.set(r, (conta.get(r) ?? 0) + 1))
    return [...respostas].reverse().reduce((melhor, r) => conta.get(r)! > conta.get(melhor)! ? r : melhor, respostas[respostas.length - 1])
}

export function Teste({ titulo, perguntas, resultados }: { titulo: string; perguntas: Pergunta[]; resultados: (Resultado & { foto: Foto; dorama?: string })[] }) {
    const [respostas, setRespostas] = useState<string[]>([])
    const [copiado, setCopiado] = useState(false)
    const pergunta = perguntas[respostas.length]
    const resultado = pergunta ? null : resultados.find(r => r.chave === apurar(respostas))
    const compartilhar = async () => {
        const texto = `${titulo} Deu ${resultado!.nome}!`
        const url = window.location.href
        if (navigator.share) { await navigator.share({ text: texto, url }).catch(() => {}); return }
        await navigator.clipboard?.writeText(`${texto} ${url}`).then(() => setCopiado(true)).catch(() => {})
    }
    return (
        <section data-bloco="especial-teste" className="page-wrap py-12 sm:py-20">
            <div className="mx-auto max-w-[520px] overflow-hidden rounded-3xl bg-gradient-to-b from-[#2b0d24] to-[#0b0908] text-white shadow-2xl">
                {pergunta ? (
                    <div className="p-6 sm:p-8">
                        <p className="font-mono text-[11px] font-black uppercase tracking-[0.14em] text-[#ff9dbd]">{titulo}</p>
                        <div aria-hidden className="mt-4 flex gap-1.5">
                            {perguntas.map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= respostas.length ? 'bg-[#ff9dbd]' : 'bg-white/20'}`} />)}
                        </div>
                        <div key={respostas.length} className="animate-[surgir_.45s_ease-out]">
                            <h2 className="mt-6 font-serif text-[28px] font-bold leading-tight">{pergunta.texto}</h2>
                            <div className="mt-5 flex flex-col gap-2.5">
                                {pergunta.opcoes.map(o => (
                                    <button key={o.rotulo} type="button" onClick={() => setRespostas([...respostas, o.vale])}
                                        className="min-h-[52px] rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-left text-[16px] font-bold transition active:scale-[.97] hover:border-[#ff9dbd] hover:bg-white/10">{o.rotulo}</button>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : resultado && (
                    <div aria-live="polite" className="animate-[revelar_.8s_cubic-bezier(.2,.8,.2,1)]">
                        <div className="relative aspect-[4/5]">
                            <img src={resultado.foto.src} alt={resultado.nome} style={{ objectPosition: resultado.foto.posicao }} className="h-full w-full object-cover" />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0908] to-transparent p-6 pt-24">
                                <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-[#ff9dbd]">O seu é</p>
                                <p className="mt-1 text-[42px] font-black leading-none">{resultado.nome}</p>
                            </div>
                        </div>
                        <div className="p-6">
                            <p className="font-serif text-[19px] italic leading-snug">{resultado.texto}</p>
                            <Link href={`/productions/${resultado.slug}`} className="mt-5 block rounded-full bg-white px-5 py-3 text-center text-[15px] font-black text-[#0d0b0f]">Assistir {resultado.dorama ?? 'o dorama'} →</Link>
                            <div className="mt-2.5 flex gap-2.5">
                                <button type="button" onClick={compartilhar} className="flex-1 rounded-full border border-white/25 px-4 py-3 text-[14px] font-bold">{copiado ? 'Link copiado ✓' : 'Compartilhar'}</button>
                                <button type="button" onClick={() => setRespostas([])} className="flex-1 rounded-full border border-white/25 px-4 py-3 text-[14px] font-bold">Fazer de novo</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <style>{'@keyframes surgir{from{opacity:0;transform:translateX(28px)}}@keyframes revelar{from{opacity:0;transform:scale(.86) rotate(-3deg)}}@media(prefers-reduced-motion:reduce){[data-bloco="especial-teste"] *{animation:none!important}}'}</style>
        </section>
    )
}
