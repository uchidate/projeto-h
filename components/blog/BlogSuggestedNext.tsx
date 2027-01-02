'use client'

import { intlLocale } from '@/lib/i18n/format'
import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { X, ArrowRight } from 'lucide-react'
import type { WPPost } from '@/lib/wordpress/types'
import { slugsLidos } from '@/lib/leitura-local'
import { readingTime, tituloDe, imagemDe } from '@/lib/utils'
import { useTranslations } from 'next-intl'

interface Props {
    /**
     * Candidatos em ordem de relevância, já pontuados por `getRelatedPosts`.
     *
     * Recebe a lista e não um post só porque a escolha final depende do que
     * ESTE visitante já leu — informação que só existe no navegador.
     */
    candidatos: WPPost[]
    /** Matéria que está sendo lida: o rótulo só promete "sobre o grupo" quando as duas têm esse grupo. */
    atual?: WPPost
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

/** O rótulo diz o que de fato liga as duas matérias: o grupo, uma tag ou nada. */
export function rotuloDaProxima(proxima: WPPost, atual?: WPPost): string {
    const grupos = new Set((atual?.related_entities?.groups ?? []).map(g => g.slug))
    const grupo = (proxima.related_entities?.groups ?? []).find(g => grupos.has(g.slug))
    if (grupo) return `Próxima sobre ${grupo.name}`
    const tags = new Set(atual?.tags ?? [])
    return (proxima.tags ?? []).some(t => tags.has(t)) ? 'Sobre o mesmo assunto' : 'Para ler em seguida'
}

export function BlogSuggestedNext({ candidatos, atual }: Props) {
    const ta = useTranslations('client.acessibilidade')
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

    const image = imagemDe(post)
    const title = tituloDe(post)
    // A lista de relacionados vem sem o texto: sem o campo, mostra a data em vez de um "1 min" inventado.
    const mins = post.acf?.reading_time ?? (post.content?.rendered ? readingTime(post.content.rendered) : null)
    const dataCurta = dataCompacta(post.date)
    const rotulo = rotuloDaProxima(post, atual)

    return (
        <>
            <div ref={inlineRef}>
                {/* As classes com "!" vencem o estilo de link do corpo do artigo. */}
                <Link href={`/blog/${post.slug}`} className="group flex flex-col gap-3 rounded-2xl border-2 border-accent-a11y p-3 !no-underline sm:flex-row sm:items-center sm:gap-4 sm:p-3.5">
                    {image && (
                        <span className="relative block h-44 w-full shrink-0 overflow-hidden rounded-xl bg-surface sm:h-28 sm:w-48">
                            <Image src={image.src} alt={image.alt || title} fill sizes="(min-width: 640px) 192px, 100vw" className="!m-0 object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                        </span>
                    )}
                    <span className="flex min-w-0 flex-1 flex-col items-start">
                        <span className="font-mono text-[11px] font-black uppercase tracking-[0.12em] text-accent-a11y">{rotulo}</span>
                        <span className="mt-1 line-clamp-3 font-serif text-[18px] font-semibold leading-snug text-foreground sm:text-[21px]">{title}</span>
                        <span className="mt-1.5 text-[12.5px] font-medium text-muted">{mins ? `${mins} min de leitura` : dataCurta}</span>
                        <span className="mt-2.5 flex h-10 w-full items-center justify-center gap-1.5 rounded-[9px] bg-accent-a11y px-5 text-[13px] font-bold text-white transition-[filter] group-hover:brightness-110 sm:h-9 sm:w-auto">
                            Ler agora <ArrowRight size={15} aria-hidden />
                        </span>
                    </span>
                </Link>
            </div>

            {flutuando && !fechado && (
                <aside
                    aria-label={ta('sugestaoLeitura')}
                    className="fixed inset-x-2 bottom-[calc(var(--ancora-h,0px)+8px)] z-200 animate-in slide-in-from-bottom-4 fade-in rounded-xl border border-border bg-surface shadow-[0_12px_40px_rgb(0_0_0/0.28)] duration-300 sm:left-auto sm:right-6 sm:w-[360px] lg:bottom-20"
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
                        aria-label={ta('fecharSugestao')}
                        className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors after:absolute after:-inset-2 after:content-[''] hover:bg-background hover:text-foreground"
                    >
                        <X size={14} />
                    </button>
                </aside>
            )}
        </>
    )
}
