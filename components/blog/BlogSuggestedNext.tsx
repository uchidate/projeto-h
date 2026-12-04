'use client'

import { intlLocale } from '@/lib/i18n/format'
import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { X, ArrowRight } from 'lucide-react'
import type { WPPost } from '@/lib/wordpress/types'
import { slugsLidos } from '@/lib/leitura-local'
import { getWPImage, stripHtml, readingTime, getWPTerms } from '@/lib/utils'

interface Props {
    /**
     * Candidatos em ordem de relevância, já pontuados por `getRelatedPosts`.
     *
     * Recebe a lista e não um post só porque a escolha final depende do que
     * ESTE visitante já leu — informação que só existe no navegador.
     */
    candidatos: WPPost[]
}

/** Fração do artigo já lida a partir da qual a sugestão aparece flutuando. */
const LIDO_PARA_SUGERIR = 0.6

/** Quem fecha não vê o flutuante de novo nesta visita, em nenhum artigo. */
const CHAVE_FECHADO = 'hh-sugestao-fechada'

function fechadoNaVisita(): boolean {
    try {
        return window.sessionStorage.getItem(CHAVE_FECHADO) === '1'
    } catch {
        return false
    }
}

/**
 * Data em formato compacto: "29 jun 2026".
 *
 * O `month: 'short'` do português não resolve sozinho — ele produz
 * "29 de jun. de 2026", 18 caracteres contra os 19 da versão por extenso, e
 * continuava sendo cortado pelo `truncate` do card. As preposições é que pesam,
 * não o nome do mês.
 *
 * `formatToParts` permite descartar o "de" e o ponto da abreviação sem montar a
 * data à mão com nomes de mês fixos no código — que quebraria em qualquer outro
 * idioma e envelheceria mal.
 *
 * Absoluta e não relativa ("há 10 dias") de propósito: data relativa depende da
 * hora em que a página é renderizada e diverge entre servidor e cliente,
 * gerando erro de hidratação numa página servida por ISR.
 */
function dataCompacta(iso: string): string {
    const partes = new Intl.DateTimeFormat(intlLocale(), {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).formatToParts(new Date(iso))
    return partes
        .filter((p) => p.type === 'day' || p.type === 'month' || p.type === 'year')
        .map((p) => (p.type === 'month' ? p.value.replace('.', '') : p.value))
        .join(' ')
}

/** Store sem mudanças: nada aqui muda durante a vida da página. */
const semAssinatura = () => () => {}

/**
 * Primeiro candidato que este visitante ainda não leu.
 *
 * Todos lidos devolve 0: sugerir algo conhecido é melhor que sumir com o bloco,
 * que tiraria a única saída no fim do artigo.
 */
function escolherNaoLido(candidatos: WPPost[]): number {
    const lidos = slugsLidos()
    const i = candidatos.findIndex((c) => !lidos.has(c.slug))
    return i > 0 ? i : 0
}

export function BlogSuggestedNext({ candidatos }: Props) {
    /**
     * Índice do candidato exibido.
     *
     * `useSyncExternalStore` e não `useState` + efeito: o índice depende do
     * localStorage, que não existe no servidor. O instantâneo de servidor
     * devolve 0 — a escolha por relevância —, o do cliente devolve o primeiro
     * não lido, e o React reconcilia sem quebrar a hidratação nem disparar o
     * render em cascata que um `setState` dentro de efeito causaria.
     *
     * Mesmo padrão que `lib/consent.ts` usa para o banner, pelo mesmo motivo.
     *
     * Sem assinatura: a lista de lidos não muda enquanto esta página está
     * aberta. O artigo que o visitante está lendo agora entra na lista, mas ele
     * não é candidato de si mesmo.
     */
    const indice = useSyncExternalStore(
        semAssinatura,
        () => escolherNaoLido(candidatos),
        () => 0,
    )

    const post = candidatos[indice] ?? candidatos[0]

    const [fechado, setFechado] = useState(false)
    const [flutuando, setFlutuando] = useState(false)
    const inlineRef = useRef<HTMLDivElement>(null)

    // O cartão fica no fim do texto. O flutuante o antecipa: entra com a maior parte do artigo lida e sai assim
    // que o cartão aparece na tela. Daí para baixo não flutua nada, porque ali já há "continue lendo".
    const onScroll = useCallback(() => {
        const el = inlineRef.current
        if (!el) return
        const cartao = el.getBoundingClientRect().top
        const inicio = el.closest('article')?.getBoundingClientRect().top ?? -window.scrollY
        const lido = (window.innerHeight - inicio) / Math.max(1, cartao - inicio)
        setFlutuando(cartao > window.innerHeight && lido >= LIDO_PARA_SUGERIR && !fechadoNaVisita())
    }, [])

    useEffect(() => {
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll, { passive: true })
        return () => {
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', onScroll)
        }
    }, [onScroll])

    const fechar = () => {
        try {
            window.sessionStorage.setItem(CHAVE_FECHADO, '1')
        } catch {
            // sem sessionStorage o fechamento vale só para esta página
        }
        setFechado(true)
    }

    const image = getWPImage(post._embedded, post.featured_image_url)
    const title = stripHtml(post.title.rendered)
    const mins = post.acf?.reading_time ?? readingTime(post.content?.rendered ?? '')
    const dataCurta = dataCompacta(post.date)
    const cat = getWPTerms(post._embedded, 'category')[0]
    const rotulo = `Sugerido para você${cat ? ` · ${cat.name}` : ''}`

    return (
        <>
            <div ref={inlineRef}>
                <Link href={`/blog/${post.slug}`} className="group flex items-stretch gap-4 border-y border-border py-4 sm:gap-5">
                    {image && (
                        <div className="relative aspect-4/3 w-28 shrink-0 self-center overflow-hidden rounded-md bg-surface sm:w-40">
                            <Image src={image.src} alt={image.alt || title} fill sizes="(min-width: 640px) 160px, 112px" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                        </div>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col justify-center">
                        <p className="mb-1 font-mono text-[10px] font-black uppercase tracking-[0.16em] text-accent">{rotulo}</p>
                        <p className="line-clamp-3 font-serif text-[19px] font-semibold leading-[1.15] tracking-[-0.02em] text-foreground transition-colors group-hover:text-accent sm:text-[23px]">
                            {title}
                        </p>
                        <p className="mt-1.5 text-[12px] text-muted">{mins} min · {dataCurta}</p>
                    </div>
                    <ArrowRight className="hidden h-5 w-5 shrink-0 self-center text-muted transition-all group-hover:translate-x-0.5 group-hover:text-accent sm:block" />
                </Link>
            </div>

            {flutuando && !fechado && (
                <aside
                    aria-label="Sugestão de leitura"
                    className="fixed inset-x-2 bottom-[calc(var(--bottom-nav-h,0px)+var(--ancora-h,0px)+8px)] z-200 animate-in slide-in-from-bottom-4 fade-in rounded-xl border border-border bg-surface shadow-[0_12px_40px_rgb(0_0_0/0.28)] duration-300 sm:left-auto sm:right-6 sm:w-[360px] lg:bottom-20"
                >
                    <Link href={`/blog/${post.slug}`} className="group flex items-center gap-3 p-3 pr-10">
                        {image && (
                            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-background">
                                <Image src={image.src} alt="" fill sizes="64px" className="object-cover" />
                            </div>
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="mb-0.5 font-mono text-[10px] font-black uppercase tracking-[0.16em] text-accent">A seguir</p>
                            <p className="line-clamp-2 font-serif text-[16px] font-semibold leading-[1.2] tracking-[-0.015em] text-foreground group-hover:text-accent">
                                {title}
                            </p>
                        </div>
                    </Link>
                    <button
                        type="button"
                        onClick={fechar}
                        aria-label="Fechar sugestão"
                        className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors after:absolute after:-inset-2 after:content-[''] hover:bg-background hover:text-foreground"
                    >
                        <X size={14} />
                    </button>
                </aside>
            )}
        </>
    )
}
