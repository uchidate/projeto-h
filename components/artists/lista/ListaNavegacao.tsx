'use client'

import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { useVizinhanca } from './useVizinhanca'
import { formatNumber } from '@/lib/i18n/format'
import type { LanguageLink } from '@/components/i18n/LanguageSwitcher'

export type IdiomasDaPagina = { availableIn: string; dismissLabel: string; links: LanguageLink[] }

const SERIF = 'font-[family-name:var(--font-playfair)]'
const KICKER = 'font-mono text-[10px] font-black uppercase tracking-[0.14em] sm:text-[11px]'
const numero = (n: number) => formatNumber(n)

/** Fim da ficha: os dois vizinhos em cartões grandes, para seguir sem voltar à lista. */
export function ListaProxima({ slug }: { slug: string }) {
    const v = useVizinhanca(slug)
    if (!v || (!v.anterior && !v.proximo)) return null
    return (
        <section aria-labelledby="lista-proxima-titulo" data-bloco="ficha-lista-proxima" className="page-wrap pb-10 pt-10 sm:pt-12">
            <div className="flex items-baseline justify-between gap-4">
                <h2 id="lista-proxima-titulo" className={`${SERIF} text-[26px] font-semibold leading-tight sm:text-[34px]`}>Continue pela lista</h2>
                <Link href={v.href} className="hidden text-[14px] font-semibold text-muted hover:text-foreground sm:inline">Voltar à lista · {v.rotulo} ›</Link>
            </div>
            <div className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4">
                {v.anterior && (
                    <Link href={`/artists/${v.anterior.slug}`} data-posicao="anterior"
                        className="order-2 flex items-center gap-4 border border-border bg-surface p-3 hover:border-accent/60 sm:order-1 sm:gap-6 sm:p-4">
                        <span className="relative h-24 w-[72px] shrink-0 overflow-hidden bg-background sm:h-32 sm:w-24">
                            {v.anterior.foto && <Image src={v.anterior.foto} alt="" fill sizes="96px" className="object-cover object-top" />}
                        </span>
                        <span className="min-w-0">
                            <span className={`${KICKER} block text-muted`}>‹ Anterior · {numero(v.posicao - 1)}</span>
                            <span className={`mt-1.5 block ${SERIF} text-[24px] font-semibold leading-tight sm:mt-2 sm:text-[30px]`}>{v.anterior.nome}</span>
                            {v.anterior.papel && <span className="mt-1 block text-[12px] text-muted sm:mt-1.5 sm:text-[13px]">{v.anterior.papel}</span>}
                        </span>
                    </Link>
                )}
                {v.proximo && (
                    <Link href={`/artists/${v.proximo.slug}`} data-posicao="proximo"
                        className="order-1 flex items-center justify-between gap-4 border border-accent bg-surface p-3 hover:bg-accent/5 sm:order-2 sm:gap-6 sm:p-4">
                        <span className="min-w-0">
                            <span className={`${KICKER} block text-accent`}>Próximo · {numero(v.posicao + 1)} ›</span>
                            <span className={`mt-1.5 block ${SERIF} text-[24px] font-semibold leading-tight sm:mt-2 sm:text-[30px]`}>{v.proximo.nome}</span>
                            {v.proximo.papel && <span className="mt-1 block text-[12px] text-muted sm:mt-1.5 sm:text-[13px]">{v.proximo.papel}</span>}
                        </span>
                        <span className="relative h-24 w-[72px] shrink-0 overflow-hidden bg-background sm:h-32 sm:w-24">
                            {v.proximo.foto && <Image src={v.proximo.foto} alt="" fill sizes="96px" className="object-cover object-top" />}
                        </span>
                    </Link>
                )}
            </div>
            <Link href={v.href} className="touch-target mt-3.5 flex h-12 items-center justify-center border border-border-strong text-[14px] font-semibold sm:hidden">Voltar à lista · {v.rotulo}</Link>
        </section>
    )
}
