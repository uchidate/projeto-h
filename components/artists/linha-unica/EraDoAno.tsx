import { useTranslations } from 'next-intl'
import Image from 'next/image'
import type { ReactNode } from 'react'
import type { MomentoDoAno, PremioDoAno } from '@/lib/artists/emMusica'
import type { ItemDaLinha } from '@/lib/artists/linhaUnica'
import { ERAS } from './comum'

type T = ReturnType<typeof useTranslations<'client.linha'>>

interface Props {
    ano: number
    indice: number
    idade: number
    estreia: boolean
    historia: MomentoDoAno[]
    trofeus: PremioDoAno[]
    destaque?: ItemDaLinha
    grupo: string
    t: T
    /** O cartão do destaque, já montado pela linha (ele carrega o estado do player e das marcas). */
    cartaoDoDestaque: ReactNode
}

/** A faixa do ano: número, idade, capítulo, prêmios e o destaque, que não se repete nos cartões. */
export function EraDoAno({ ano, indice, idade, estreia, historia, trofeus, destaque, grupo, t, cartaoDoDestaque }: Props) {
    const cor = ERAS[indice % ERAS.length]
    const fundo = destaque?.obra ? destaque.obra.cena || destaque.obra.capa : destaque?.musica?.coverUrl
    return (
        <div className="relative overflow-hidden rounded-2xl pb-8 text-white" style={{ background: cor }}>
            {fundo && <Image src={fundo} alt="" fill sizes="(min-width: 1024px) 1100px, 100vw" unoptimized={!!destaque?.musica} className="object-cover object-[center_25%]" />}
            <span aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(100deg, ${cor}f2 35%, ${cor}99)` }} />
            <span aria-hidden className="absolute -top-3 right-3 font-[family-name:var(--font-playfair)] text-[92px] font-black leading-none text-white/10 sm:text-[150px]">{ano}</span>
            <div className="relative flex flex-col gap-4 p-4 sm:p-6 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0 md:max-w-[55%]">
                    <p className="font-mono text-[11px] font-black uppercase tracking-[0.14em]">{ano}{idade > 10 && idade < 90 ? ` · ${t('idade', { idade })}` : ''}{estreia ? ` · ${t('estreia')}` : ''}</p>
                    {estreia && <h3 className="mt-2 font-[family-name:var(--font-playfair)] text-[23px] font-bold leading-tight sm:text-[32px]">{t('comecoNo', { grupo })}</h3>}
                    {historia.map(m => (
                        <div key={m.titulo} className="mt-2">
                            <h3 className="font-[family-name:var(--font-playfair)] text-[21px] font-bold leading-tight sm:text-[30px]">{m.titulo}</h3>
                            {m.fala && (
                                <blockquote className="mt-2 border-l-2 border-white/60 pl-3 text-[13px] leading-5 text-white/90">
                                    “{m.fala}”{m.quem && <footer className="text-[11px] text-white/70">{m.quem}</footer>}
                                </blockquote>
                            )}
                            <a href="#carreira-completa" className="mt-1 inline-block text-[12px] font-bold underline underline-offset-2">{t('capitulo')}</a>
                        </div>
                    ))}
                    {trofeus.length > 0 && (
                        <ul className="mt-3 flex flex-wrap gap-2">
                            {trofeus.map((p, j) => (
                                <li key={j} className="rounded-xl bg-linear-to-br from-[#ffe7a3] to-[#d9a21b] px-3 py-1.5 text-[12px] text-[#3a2a00]">🏆 <strong>{p.categoria}</strong>{p.obra ? ` · ${p.obra}` : ''}{p.evento && ` · ${p.evento}`}</li>
                            ))}
                        </ul>
                    )}
                </div>
                {destaque && (
                    <div className="min-w-0 rounded-2xl border border-white/20 bg-black/40 p-2 md:w-[42%] md:max-w-[400px]">
                        <p className="px-1 pb-1.5 font-mono text-[10px] font-black uppercase tracking-[0.14em]">{t('destaque')}</p>
                        <div className="text-foreground">{cartaoDoDestaque}</div>
                    </div>
                )}
            </div>
        </div>
    )
}
