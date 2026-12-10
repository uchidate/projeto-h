'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Play } from 'lucide-react'
import Link from '@/components/i18n/LocalizedLink'
import { Revelar } from './Animacoes'

export interface Musica { titulo: string; ano: string; de?: string; youtube: string }

const capaDoClipe = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

/**
 * O lado cantor de quem o especial mostra: o nome do grupo em letras gigantes, a pessoa na
 * frente e os sucessos tocando ali mesmo. O YouTube só carrega depois do toque.
 */
export function Palco({ olho = 'No palco', grupo, texto, foto, href, musicas }: { olho?: string; grupo: string; texto: string; foto: { src: string; posicao: string }; href?: string; musicas: Musica[] }) {
    const [escolhida, setEscolhida] = useState(0)
    const [tocando, setTocando] = useState(false)
    const atual = musicas[escolhida]
    const tocar = (i: number) => { setEscolhida(i); setTocando(true) }
    // O nome ocupa a largura toda, seja "IU" ou "GIRL'S DAY".
    const corpo = `min(${Math.round(125 / Math.max(grupo.length, 3))}vw, 190px)`
    return (
        <section data-bloco="movimento-palco" aria-label={`${olho}: ${grupo}`} className="overflow-hidden bg-[#0b0908] py-12 text-white sm:py-20">
            <div className="page-wrap">
                <p className="text-center font-mono text-[11px] font-black uppercase tracking-[0.2em] text-[#ff9dbd]">{olho}</p>
                <Revelar>
                    <p aria-hidden="true" style={{ fontSize: corpo }} className="mt-3 whitespace-nowrap bg-gradient-to-b from-white to-[#ff5a8c] bg-clip-text text-center font-black uppercase leading-[0.9] tracking-[-0.04em] text-transparent">{grupo}</p>
                </Revelar>
                <div className="mx-auto max-w-[760px]">
                    {/* eslint-disable-next-line @next/next/no-img-element -- quadro do próprio vídeo, já no tamanho certo */}
                    <img src={foto.src} alt="" loading="lazy" style={{ objectPosition: foto.posicao }} className="relative mx-auto mt-4 aspect-[4/5] w-[62%] max-w-[300px] rounded-2xl object-cover shadow-[0_24px_60px_rgba(255,90,140,0.35)]" />
                    <h2 className="sr-only">{grupo}</h2>
                    <p className="mt-6 text-center text-[17px] leading-7 text-white/80 sm:text-[19px] sm:leading-8">{texto}</p>
                    <div className="relative mt-8 aspect-video overflow-hidden rounded-2xl bg-black">
                        {tocando ? (
                            <iframe key={atual.youtube} src={`https://www.youtube-nocookie.com/embed/${atual.youtube}?autoplay=1&rel=0`} title={atual.titulo}
                                allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="absolute inset-0 h-full w-full" />
                        ) : (
                            <button type="button" onClick={() => setTocando(true)} aria-label={`Tocar ${atual.titulo}`} className="group absolute inset-0 block h-full w-full">
                                <Image src={capaDoClipe(atual.youtube)} alt="" fill sizes="(min-width: 800px) 760px, 100vw" className="object-cover opacity-85 transition-opacity group-hover:opacity-100" />
                                <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-[#0d0b0f] transition-transform group-hover:scale-110"><Play size={28} fill="currentColor" /></span>
                            </button>
                        )}
                    </div>
                    <ol className="mt-4 space-y-2">
                        {musicas.map((m, i) => (
                            <li key={m.youtube}>
                                <button type="button" onClick={() => tocar(i)} aria-current={i === escolhida}
                                    className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition-colors ${i === escolhida ? 'border-accent bg-white/10' : 'border-white/15 hover:border-white/40'}`}>
                                    <span className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-lg">
                                        <Image src={capaDoClipe(m.youtube)} alt="" fill sizes="96px" className="object-cover" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-[16px] font-extrabold">{m.titulo}</span>
                                        <span className="block text-[12px] text-white/60">{m.de ? `${m.de} · ` : ''}{m.ano}</span>
                                    </span>
                                    <Play size={16} className={i === escolhida ? 'text-accent' : 'text-white/40'} fill="currentColor" />
                                </button>
                            </li>
                        ))}
                    </ol>
                    {href && <p className="mt-6 text-center"><Link href={href} className="inline-block rounded-full border border-white/30 px-5 py-2 text-[14px] font-bold hover:border-accent hover:text-accent">Ver a página →</Link></p>}
                </div>
            </div>
        </section>
    )
}
