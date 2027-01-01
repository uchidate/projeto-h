'use client'

/**
 * Blocos para quem assiste dorama: o cartão do dorama, o "o que ver hoje" pelo clima e a maratona.
 * O "já vi" fica no aparelho (localStorage) e vale para os três ao mesmo tempo.
 */
import { useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { ProductionTrailer } from '@/components/productions/ProductionTrailer'
import type { Dorama, Vinculos } from '@/lib/movimento/doramas'
import { formatarNota } from '@/lib/productions/nota'

const CHAVE = 'hh-doramas-vistos'
const AVISO = 'hh-doramas-mudou'

function assinar(avisar: () => void) {
    window.addEventListener(AVISO, avisar)
    window.addEventListener('storage', avisar)
    return () => {
        window.removeEventListener(AVISO, avisar)
        window.removeEventListener('storage', avisar)
    }
}
const ler = () => { try { return localStorage.getItem(CHAVE) ?? '' } catch { return '' } }

function useVistos() {
    const guardado = useSyncExternalStore(assinar, ler, () => '')
    const vistos = new Set(guardado.split(',').filter(Boolean))
    const alternar = (slug: string) => {
        const novo = new Set(vistos)
        if (!novo.delete(slug)) novo.add(slug)
        try { localStorage.setItem(CHAVE, [...novo].join(',')) } catch { /* navegação anônima: só não guarda */ }
        window.dispatchEvent(new Event(AVISO))
    }
    return { vistos, alternar }
}

function Poster({ dorama, largura, className = '' }: { dorama: Dorama; largura: number; className?: string }) {
    return (
        <span className={`relative block aspect-[2/3] overflow-hidden rounded-xl bg-white/10 ${className}`}>
            {dorama.poster
                ? <Image src={dorama.poster} alt={`Pôster de ${dorama.titulo}`} fill sizes={`${largura}px`} className="object-cover" />
                : <span className="flex h-full items-center justify-center p-2 text-center text-[13px] font-bold">{dorama.titulo}</span>}
        </span>
    )
}

const ficha = (d: Dorama) => [d.ano, d.canal, d.episodios ? `${d.episodios} episódios` : null].filter(Boolean).join(' · ')

/** Faixa que desliza com o dedo. */
function Trilho({ titulo, children }: { titulo: string; children: React.ReactNode }) {
    return (
        <div className="mt-10">
            <h3 className="font-serif text-[22px] font-bold sm:text-[28px]">{titulo}</h3>
            <ul className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">{children}</ul>
        </div>
    )
}

export function CartaoDorama({ dorama, olho, titulo, texto, vinculos }: { dorama: Dorama; olho: string; titulo: string; texto: string; vinculos?: Vinculos | null }) {
    const { vistos, alternar } = useVistos()
    const visto = vistos.has(dorama.slug)
    return (
        <section className="page-wrap overflow-hidden py-10 sm:py-16">
            <div className="mx-auto max-w-[860px]">
                <p className="font-mono text-[11px] font-black uppercase tracking-[0.14em] text-accent">{olho}</p>
                <h2 className="mt-2 font-serif text-[38px] font-bold leading-[1.02] sm:text-[56px]">{titulo}</h2>
                <p className="mt-4 text-[17px] leading-8 text-foreground-subtle sm:text-[19px]">{texto}</p>

                <div className="mt-7 overflow-hidden rounded-3xl bg-[#14100f] text-white shadow-xl">
                    {dorama.cena && (
                        <div className="relative aspect-[4/3] overflow-hidden sm:aspect-video">
                            <Image src={dorama.cena} alt={`Cena de ${dorama.titulo}`} fill sizes="(min-width: 900px) 860px, 100vw" className="object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#14100f] via-[#14100f]/10 to-transparent" />
                        </div>
                    )}
                    <div className={`relative flex gap-4 p-4 sm:gap-7 sm:p-7 ${dorama.cena ? '-mt-16 sm:-mt-28' : ''}`}>
                        <Poster dorama={dorama} largura={200} className="w-[104px] shrink-0 shadow-2xl sm:w-[170px]" />
                        <div className="min-w-0 flex-1 self-end">
                            <p className="font-serif text-[24px] font-bold leading-tight sm:text-[36px]">{dorama.titulo}</p>
                            <p className="mt-1.5 text-[13px] text-white/65">{ficha(dorama)}</p>
                            {!!dorama.nota && <p className="mt-1.5 text-[16px] font-black text-[#ffcf6b]">★ {formatarNota(dorama.nota)}</p>}
                        </div>
                    </div>
                    {dorama.onde.length > 0 && (
                        <div className="px-4 pb-4 sm:px-7">
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">Onde assistir</p>
                            <ul className="mt-1.5 flex flex-wrap gap-1.5">
                                {dorama.onde.map(o => <li key={o} className="rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-semibold">{o}</li>)}
                            </ul>
                        </div>
                    )}
                    <div className="grid grid-cols-2 border-t border-white/10 text-[14px] font-bold">
                        <button type="button" onClick={() => alternar(dorama.slug)} aria-pressed={visto}
                            className={`min-h-[54px] transition-colors ${visto ? 'bg-accent text-white' : 'hover:bg-white/5'}`}>
                            {visto ? '♥ Já vi' : '♡ Já vi esse'}
                        </button>
                        <Link href={`/productions/${dorama.slug}`} className="flex min-h-[54px] items-center justify-center border-l border-white/10 hover:bg-white/5">
                            Elenco e sinopse →
                        </Link>
                    </div>
                </div>

                {dorama.trailer && (
                    <div className="mt-10">
                        <h3 className="mb-4 font-serif text-[22px] font-bold sm:text-[28px]">Assista ao trailer</h3>
                        <div className="overflow-hidden rounded-2xl">
                            <ProductionTrailer videoId={dorama.trailer} title={`Trailer de ${dorama.titulo}`} playLabel={`Tocar o trailer de ${dorama.titulo}`} />
                        </div>
                    </div>
                )}

                {dorama.elenco.length > 0 && (
                    <Trilho titulo="Quem está no elenco">
                        {dorama.elenco.map(p => (
                            <li key={p.slug} className="w-[104px] shrink-0 snap-start text-center sm:w-[124px]">
                                <Link href={`/artists/${p.slug}`} className="group block">
                                    <span className="relative mx-auto block aspect-square overflow-hidden rounded-full bg-surface ring-2 ring-transparent transition group-hover:ring-accent">
                                        {p.foto && <Image src={p.foto} alt={p.nome} fill sizes="124px" className="object-cover object-top" />}
                                    </span>
                                    <span className="mt-2 block text-[13px] font-bold leading-tight">{p.nome}</span>
                                    {p.papel && <span className="mt-0.5 block text-[11px] leading-tight text-muted">{p.papel}</span>}
                                </Link>
                            </li>
                        ))}
                    </Trilho>
                )}

                {!!vinculos?.outros.length && (
                    <Trilho titulo={`Mais de ${vinculos.nome}`}>
                        {vinculos.outros.map(o => (
                            <li key={o.slug} className="w-[120px] shrink-0 snap-start sm:w-[150px]">
                                <Link href={`/productions/${o.slug}`} className="block">
                                    <span className="relative block aspect-[2/3] overflow-hidden rounded-xl bg-surface">
                                        {o.poster && <Image src={o.poster} alt={o.titulo} fill sizes="150px" className="object-cover" />}
                                    </span>
                                    <span className="mt-1.5 block text-[13px] font-bold leading-tight">{o.titulo}</span>
                                    <span className="text-[11px] text-muted">{o.ano}</span>
                                </Link>
                            </li>
                        ))}
                    </Trilho>
                )}

                {!!vinculos?.materias.length && (
                    <Trilho titulo={`Leia sobre ${vinculos.nome}`}>
                        {vinculos.materias.map(m => (
                            <li key={m.slug} className="w-[240px] shrink-0 snap-start">
                                <Link href={`/blog/${m.slug}`} className="block">
                                    <span className="relative block aspect-video overflow-hidden rounded-xl bg-surface">
                                        {m.foto && <Image src={m.foto} alt="" fill sizes="240px" className="object-cover" />}
                                    </span>
                                    <span className="mt-2 line-clamp-3 block text-[14px] font-bold leading-snug">{m.titulo}</span>
                                </Link>
                            </li>
                        ))}
                    </Trilho>
                )}
                {vinculos && <p className="mt-4"><Link href={`/artists/${vinculos.artista}`} className="inline-block rounded-full border border-border px-5 py-2.5 text-[14px] font-bold hover:border-accent hover:text-accent">Tudo sobre {vinculos.nome} →</Link></p>}
            </div>
        </section>
    )
}

export function Humor({ titulo, opcoes }: { titulo: string; opcoes: { emoji: string; rotulo: string; porque: string; dorama: Dorama }[] }) {
    const [escolhida, setEscolhida] = useState<number | null>(null)
    const o = escolhida === null ? null : opcoes[escolhida]
    return (
        <section className="page-wrap py-10 sm:py-16">
            <div className="mx-auto max-w-[860px] rounded-3xl bg-gradient-to-br from-[#3a0d24] via-[#1c0b18] to-[#0b0908] p-5 text-white sm:p-10">
                <p className="font-mono text-[11px] font-black uppercase tracking-[0.14em] text-[#ff9fc4]">O que ver hoje</p>
                <h2 className="mt-2 font-serif text-[32px] font-bold leading-[1.05] sm:text-[46px]">{titulo}</h2>
                <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {opcoes.map((op, i) => (
                        <button key={op.rotulo} type="button" onClick={() => setEscolhida(i)} aria-pressed={escolhida === i}
                            className={`flex min-h-[92px] flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition ${escolhida === i ? 'border-[#ff9fc4] bg-[#ff9fc4] text-[#2a0716]' : 'border-white/15 bg-white/5 hover:bg-white/10'}`}>
                            <span aria-hidden className="text-[28px] leading-none">{op.emoji}</span>
                            <span className="mt-2 text-[14px] font-bold leading-tight">{op.rotulo}</span>
                        </button>
                    ))}
                </div>
                <div aria-live="polite">
                    {o && (
                        <div key={o.rotulo} className="mt-6 flex animate-[surgir_.45s_ease-out] gap-4 rounded-2xl bg-white p-4 text-[#14100f] motion-reduce:animate-none">
                            <style>{'@keyframes surgir{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}'}</style>
                            <Poster dorama={o.dorama} largura={120} className="w-[96px] shrink-0 sm:w-[120px]" />
                            <div className="min-w-0">
                                <p className="text-[11px] font-black uppercase tracking-[0.14em] text-accent">Assista</p>
                                <p className="mt-1 font-serif text-[22px] font-bold leading-tight">{o.dorama.titulo}</p>
                                <p className="mt-1.5 text-[14px] leading-6">{o.porque}</p>
                                <Link href={`/productions/${o.dorama.slug}`} className="mt-3 inline-block rounded-full bg-[#14100f] px-4 py-2 text-[13px] font-bold text-white">Quero ver →</Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}

/** Nível pela fração vista. */
export function nivelDaMaratona(vistos: number, total: number): string {
    if (vistos === 0) return 'Sua maratona começa aqui'
    if (vistos === total) return 'Realeza dos doramas 👑'
    if (vistos / total >= 0.7) return 'Quase na realeza'
    if (vistos / total >= 0.4) return 'Fã de carteirinha'
    return 'Já pegou gosto'
}

export function Maratona({ titulo, doramas }: { titulo: string; doramas: Dorama[] }) {
    const { vistos, alternar } = useVistos()
    const [copiado, setCopiado] = useState(false)
    const quantos = doramas.filter(d => vistos.has(d.slug)).length
    const horas = Math.round(doramas.filter(d => !vistos.has(d.slug)).reduce((s, d) => s + (d.episodios ?? 16) * (d.minutos || 65), 0) / 60)

    const compartilhar = async () => {
        const text = `Já vi ${quantos} de ${doramas.length} doramas das rainhas: ${nivelDaMaratona(quantos, doramas.length)}. E você?`
        const url = window.location.href.split('?')[0]
        try {
            if (navigator.share) await navigator.share({ text, url })
            else { await navigator.clipboard.writeText(`${text} ${url}`); setCopiado(true) }
        } catch { /* quem fecha a folha de compartilhar não precisa de aviso */ }
    }

    return (
        <section className="page-wrap py-10 sm:py-16">
            <div className="mx-auto max-w-[860px]">
                <p className="font-mono text-[11px] font-black uppercase tracking-[0.14em] text-accent">Sua maratona</p>
                <h2 className="mt-2 font-serif text-[34px] font-bold leading-[1.05] sm:text-[48px]">{titulo}</h2>
                <p className="mt-3 text-[16px] text-foreground-subtle">Toque nos que você já viu.</p>
                <ul className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-4">
                    {doramas.map(d => {
                        const visto = vistos.has(d.slug)
                        return (
                            <li key={d.slug}>
                                <button type="button" onClick={() => alternar(d.slug)} aria-pressed={visto} aria-label={d.titulo} className="relative block w-full active:scale-95">
                                    <Poster dorama={d} largura={280} className={`transition duration-300 ${visto ? 'ring-4 ring-accent' : 'saturate-[.35]'}`} />
                                    {visto && <span aria-hidden className="absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-accent text-[16px] text-white shadow-lg">♥</span>}
                                </button>
                                <p className="mt-1.5 text-center text-[12px] font-bold leading-tight">{d.titulo}</p>
                            </li>
                        )
                    })}
                </ul>
                <div className="mt-7 rounded-3xl bg-[#14100f] p-5 text-white sm:p-8" aria-live="polite">
                    <div className="flex items-end justify-between gap-4">
                        <p className="font-serif text-[24px] font-bold leading-tight sm:text-[32px]">{nivelDaMaratona(quantos, doramas.length)}</p>
                        <p className="shrink-0 text-[40px] font-black leading-none text-accent">{quantos}<span className="text-[20px] text-white/45">/{doramas.length}</span></p>
                    </div>
                    <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${(quantos / doramas.length) * 100}%` }} />
                    </div>
                    <p className="mt-3 text-[14px] text-white/65">
                        {horas > 0 ? `Faltam cerca de ${horas} horas de maratona. Separe o lámen.` : 'Você viu tudo. Hora de rever o seu favorito.'}
                    </p>
                    <button type="button" onClick={compartilhar} className="mt-5 min-h-[48px] w-full rounded-full bg-white text-[15px] font-black text-[#14100f] sm:w-auto sm:px-8">
                        {copiado ? 'Copiado! Cole onde quiser' : 'Compartilhar meu resultado'}
                    </button>
                </div>
            </div>
        </section>
    )
}
