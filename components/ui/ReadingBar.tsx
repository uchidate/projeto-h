'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState, useCallback, useRef, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import Link from '@/components/i18n/LocalizedLink'
import { useDestinoDoVoltar } from '@/components/navegacao/useDestinoDoVoltar'
import Image from 'next/image'
import { Check, ChevronDown, ChevronLeft, ChevronRight, Share2, X } from 'lucide-react'
import { CompartilharBotao } from '@/components/ui/CompartilharBotao'
import { BarraAncorada } from '@/components/ui/BarraAncorada'

interface Anchor { href: string; label: string }
interface Passo { href: string; label: string }
/** Páginas do mesmo nível (ex.: outros integrantes do grupo), para trocar sem voltar à lista. */
interface Irmaos { grupo: string; itens: Passo[] }

/** Quem sugerir na faixa de uma ficha e por quê: `texto` é o motivo, `motivo` serve para medir o clique. */
export interface SugestaoDaFaixa { href: string; nome: string; foto: string | null; texto: string; motivo: string; papel?: string | null }
export interface Sugestoes {
    /** Lista de onde a pessoa veio, quando veio de uma. */
    origem?: { rotulo: string; href: string } | null
    /** Atalho › na barra: o próximo da lista de origem. */
    proximo?: { href: string; nome: string } | null
    itens: SugestaoDaFaixa[]
}

interface Props {
    /** Painel ⌄ da ficha: de onde a pessoa veio e quem ver em seguida, cada um com o motivo. */
    sugestoes?: Sugestoes | null
    backHref: string
    backLabel: string
    tagLabel?: string
    tagColor?: string
    tagHref?: string
    title: string
    pageUrl: string
    scrollThreshold?: number
    pageAnchors?: Anchor[]
    actions?: ReactNode
    /** Celular: ocupa o lugar do título na barra (guia de leitura dos artigos). */
    guiaCelular?: ReactNode
    /**
     * "Onde estou" (fichas): a barra fica sempre à vista, com o caminho até a página (Início › Seção ›
     * … › nome) e as seções em abas. `caminho` traz os degraus acima da página, sem ela.
     */
    caminho?: Passo[]
    irmaos?: Irmaos
}

/**
 * O botão ⌄ do painel passa batido se for só uma setinha. Enquanto a pessoa nunca o abriu neste aparelho, ele
 * leva um ponto pulsando; depois da primeira abertura fica só o rosto das sugestões, sem chamar atenção.
 */
const CHAVE_PAINEL_VISTO = 'hh-painel-visto'
const ouvintesPainel = new Set<() => void>()
const assinarPainel = (f: () => void) => { ouvintesPainel.add(f); return () => { ouvintesPainel.delete(f) } }
const painelJaVisto = () => { try { return window.localStorage.getItem(CHAVE_PAINEL_VISTO) === '1' } catch { return true } }
const marcarPainelVisto = () => {
    try { window.localStorage.setItem(CHAVE_PAINEL_VISTO, '1') } catch { /* sem armazenamento: o ponto some só nesta página */ }
    ouvintesPainel.forEach(f => f())
}

/** Altura reservada no fluxo enquanto a barra fixa ainda não mediu a si mesma (evita salto de layout). */
const ALTURA_INICIAL = 'calc(var(--reading-bar-h, 96px) - var(--reading-bar-abas-h, 44px))'

export function ReadingBar({ sugestoes, backHref, backLabel, tagLabel, tagColor, tagHref, title, pageUrl, scrollThreshold = 220, pageAnchors = [], actions, guiaCelular, caminho, irmaos }: Props) {
    const fixa = !!caminho
    // Ficha com abas: a linha das abas é de vidro e a foto da ficha começa por trás dela, ganhando a altura da linha.
    const vidro = fixa && pageAnchors.length > 0
    const tc = useTranslations('client')
    const t = useTranslations('client.readingBar')
    const { rotulo: rotuloDoVoltar, aoClicar: aoVoltar } = useDestinoDoVoltar(backLabel)
    const [progress, setProgress] = useState(0)
    const [visible, setVisible] = useState(fixa)
    const [activeAnchor, setActiveAnchor] = useState<string>('')
    const [shared, setShared] = useState(false)
    const [painel, setPainel] = useState(false)
    const destaque = sugestoes?.itens.find(i => i.href === sugestoes.proximo?.href) ?? sugestoes?.itens[0]
    const carrossel = (sugestoes?.itens ?? []).filter(i => i !== destaque && i.motivo === 'conexao')
    const painelVisto = useSyncExternalStore(assinarPainel, painelJaVisto, () => true)
    const rostos = (sugestoes?.itens ?? []).map(i => i.foto).filter((f): f is string => !!f).slice(0, 2)
    const temPainel = fixa && ((!!irmaos && irmaos.itens.length > 0) || !!sugestoes?.itens.length)
    const navRef = useRef<HTMLDivElement>(null)
    const barraRef = useRef<HTMLDivElement>(null)

    const onScroll = useCallback(() => {
        const el = document.documentElement
        const total = el.scrollHeight - el.clientHeight
        setProgress(total > 0 ? Math.min(100, (el.scrollTop / total) * 100) : 0)
        setVisible(fixa || el.scrollTop > scrollThreshold)
    }, [scrollThreshold, fixa])

    useEffect(() => {
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [onScroll])

    /**
     * Publica a altura desta barra em `--reading-bar-h`.
     *
     * Quatro componentes já liam essa variável — as fichas de grupo e fandom, o
     * calendário e a barra lateral do blog — mas NINGUÉM a definia: todos caíam
     * no fallback de 42px, um número chutado que ninguém media. Quando a barra
     * some, o valor tem que ir a zero, senão o que vem abaixo fica com um vão.
     *
     * Mesmo contrato do `--site-header-h`: quem ocupa espaço fixo publica sua
     * altura, e quem se posiciona abaixo lê — em vez de cada um adivinhar.
     */
    useEffect(() => {
        const raiz = document.documentElement
        const barra = barraRef.current
        if (!barra) return
        const atualizar = () => {
            raiz.style.setProperty(
                '--reading-bar-h',
                visible ? `${Math.ceil(barra.offsetHeight)}px` : '0px',
            )
            raiz.style.setProperty('--reading-bar-abas-h', vidro && navRef.current ? `${Math.ceil(navRef.current.offsetHeight)}px` : '0px')
        }
        atualizar()
        const ro = new ResizeObserver(atualizar)
        ro.observe(barra)
        return () => {
            ro.disconnect()
            raiz.style.removeProperty('--reading-bar-h')
            raiz.style.removeProperty('--reading-bar-abas-h')
        }
    }, [visible, vidro])

    // Fichas: a seção atual é a última cujo topo já passou da linha de leitura. Mais firme que observar
    // interseção, que deixa a aba vazia nos vãos entre seções e depois de um salto de rolagem.
    useEffect(() => {
        if (!fixa || pageAnchors.length === 0) return
        let quadro = 0
        const medir = () => {
            quadro = 0
            let achada = ''
            for (const a of pageAnchors) {
                const el = document.getElementById(a.href.slice(1))
                if (el && el.getBoundingClientRect().top <= 180) achada = a.href
            }
            setActiveAnchor(achada)
        }
        const aoRolar = () => { if (!quadro) quadro = requestAnimationFrame(medir) }
        medir()
        window.addEventListener('scroll', aoRolar, { passive: true })
        return () => { window.removeEventListener('scroll', aoRolar); if (quadro) cancelAnimationFrame(quadro) }
    }, [fixa, pageAnchors])

    // Track active section via IntersectionObserver
    useEffect(() => {
        if (fixa || pageAnchors.length === 0) return
        const ids = pageAnchors.map(a => a.href.replace('#', ''))
        const elements = ids.map(id => document.getElementById(id)).filter(Boolean) as HTMLElement[]
        if (elements.length === 0) return

        // Persistent map so every callback sees the full picture, not just changed entries
        const visibilityMap = new Map<string, boolean>()
        elements.forEach(el => visibilityMap.set(el.id, false))

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(e => visibilityMap.set(e.target.id, e.isIntersecting))
                // Always pick the first section in DOM order that's in the active zone
                const first = elements.find(el => visibilityMap.get(el.id))
                if (first) setActiveAnchor('#' + first.id)
            },
            { rootMargin: '-10% 0px -60% 0px', threshold: 0 }
        )
        elements.forEach(el => observer.observe(el))
        return () => observer.disconnect()
    }, [fixa, pageAnchors])

    // Scroll active anchor into view in the nav bar
    useEffect(() => {
        if (!activeAnchor || !navRef.current) return
        const btn = navRef.current.querySelector(`[data-anchor="${activeAnchor}"]`) as HTMLElement | null
        if (btn) btn.scrollIntoView?.({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }, [activeAnchor])

    const hasAnchors = pageAnchors.length > 0
    const selectedAnchor = activeAnchor || pageAnchors[0]?.href || ''

    const navigateToAnchor = (href: string) => {
        const target = document.getElementById(href.replace('#', ''))
        if (!target) return
        window.history.replaceState(null, '', href)
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        setActiveAnchor(href)
    }

    useEffect(() => {
        if (!painel) return
        const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setPainel(false) }
        window.addEventListener('keydown', esc)
        return () => window.removeEventListener('keydown', esc)
    }, [painel])

    const sharePage = async () => {
        try {
            if (navigator.share) await navigator.share({ title, url: pageUrl })
            else await navigator.clipboard.writeText(pageUrl)
            setShared(true)
            window.setTimeout(() => setShared(false), 2000)
        } catch { /* cancelamento ou clipboard indisponível: mantém a barra estável */ }
    }

    const trilha = caminho && (
        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
            <ol className="flex min-w-0 items-center gap-1 text-[12.5px] text-muted">
                {caminho.map((p, i) => (
                    <li key={p.href} className={`flex shrink-0 items-center gap-1 ${i === 0 ? 'max-sm:hidden' : 'max-w-[34%]'}`}>
                        <Link href={p.href} className="truncate hover:text-foreground">{p.label}</Link>
                        <span aria-hidden className="text-border">›</span>
                    </li>
                ))}
                <li aria-current="page" className="min-w-0 flex-1 truncate font-bold text-foreground">{title}</li>
            </ol>
        </nav>
    )

    return (
        <>
        <BarraAncorada
            posicao="fixed"
            z={320}
            // O invólucro fixo ocupa a altura da barra mesmo invisível; sem isto ele engolia o clique de
            // quem estivesse por baixo (ex.: o link "Read in English" do aviso de idioma da ficha).
            className="pointer-events-none left-1/2 -translate-x-1/2 w-full max-w-[1440px]"
        >
        <div
            ref={barraRef}
            // Ponto de apoio estável para o teste. `container.firstChild`
            // dependia de a barra ser o primeiro nó, e quebrou assim que o
            // ancoramento virou um invólucro — teste medindo posição no DOM
            // em vez do que ele quer afirmar.
            data-reading-bar=""
            className={`
                w-full motion-reduce:transition-none
                relative isolate flex flex-col
                border-b border-border/50 ${vidro ? '' : 'bg-white dark:bg-background'}
                transition-[opacity,transform] duration-200 ease-out
                ${visible ? 'pointer-events-auto opacity-100 translate-y-0' : 'opacity-0 -translate-y-1 pointer-events-none'}
            `}
        >
            {vidro && <div aria-hidden className="absolute inset-x-0 top-0 -z-10 bg-white dark:bg-background" style={{ bottom: 'var(--reading-bar-abas-h, 44px)' }} />}
            {/* Barra de progresso */}
            <div className="h-[2px] bg-border/30">
                <div
                    className="h-full bg-accent transition-[width] duration-75 ease-out"
                    style={{ width: `${progress}%` }}
                />
            </div>

            {/* Mobile/tablet: contexto, seção e compartilhamento em uma faixa. */}
            <div className={`page-wrap flex touch-target w-full min-w-0 items-center gap-2 ${fixa ? '' : 'lg:hidden'}`}>
                {/* O "‹" diz para onde leva: a página de onde a pessoa veio (volta ao ponto exato, com
                    rolagem e filtros), ou a lista da seção quando ela chegou direto, por busca ou link. */}
                <Link
                    href={backHref}
                    onClick={aoVoltar}
                    className={`touch-target flex min-w-0 items-center gap-1 text-[13px] font-bold text-foreground transition-colors hover:text-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent ${guiaCelular ? 'shrink-0' : 'max-w-[40%] shrink-0'}`}
                    aria-label={tc('readingBar.back', { label: rotuloDoVoltar })}
                >
                    <ChevronLeft className="shrink-0" size={16} />
                    {!guiaCelular && !fixa && <span className="min-w-0 truncate">{rotuloDoVoltar}</span>}
                </Link>

                {trilha}

                {!trilha && !guiaCelular && !hasAnchors && (
                    <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-muted">{title}</span>
                )}

                {guiaCelular}

                {hasAnchors && !guiaCelular && !fixa && (
                    <label className="min-w-0 flex-1">
                        <span className="sr-only">{t('jumpToSection')}</span>
                        <select
                            value={selectedAnchor}
                            onChange={event => navigateToAnchor(event.target.value)}
                            className="touch-target w-full min-w-0 cursor-pointer truncate border border-border bg-background px-3 font-mono text-[10px] font-black uppercase tracking-widest text-foreground transition-colors hover:border-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent"
                            aria-label={t('jumpToSection')}
                        >
                            {pageAnchors.map(anchor => <option key={anchor.href} value={anchor.href}>{anchor.label}</option>)}
                        </select>
                    </label>
                )}

                {fixa && sugestoes?.proximo && (
                    <Link
                        href={sugestoes.proximo.href}
                        data-posicao="proximo"
                        aria-label={t('proximoArtista', { nome: sugestoes.proximo.nome })}
                        className="touch-target flex min-w-(--tap-target-min) shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-foreground"
                    >
                        <ChevronRight size={18} />
                    </Link>
                )}

                {temPainel && (
                    <button
                        type="button"
                        onClick={() => { setPainel(v => !v); marcarPainelVisto() }}
                        aria-expanded={painel}
                        aria-label={t('trocar')}
                        className={`touch-target relative ml-auto flex shrink-0 items-center gap-1 rounded-full border py-0.5 pl-1 pr-1.5 text-foreground transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent ${painel ? 'border-accent bg-accent/15' : 'border-accent/40 bg-accent/10 hover:border-accent'}`}
                    >
                        {rostos.length > 0 && (
                            <span aria-hidden className="flex -space-x-2">
                                {rostos.map(r => <Image key={r} src={r} alt="" width={24} height={24} className="rounded-full object-cover object-top ring-2 ring-background" style={{ width: 24, height: 24 }} />)}
                            </span>
                        )}
                        {painel ? <X size={16} aria-hidden /> : <ChevronDown size={16} aria-hidden />}
                        {!painelVisto && (
                            <span aria-hidden className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-a11y opacity-75" />
                                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent-a11y" />
                            </span>
                        )}
                    </button>
                )}

                {!fixa && (
                    <button
                        type="button"
                        onClick={sharePage}
                        className="touch-target ml-auto flex min-w-(--tap-target-min) shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent active:bg-surface"
                        aria-label={shared ? t('shared') : t('share')}
                    >
                        {shared ? <Check size={15} /> : <Share2 size={16} />}
                    </button>
                )}
            </div>

            {/* Desktop · linha 1: back + título + share */}
            <div className={`page-wrap hidden touch-target w-full min-w-0 items-center gap-3 ${fixa ? '' : 'lg:flex'}`}>
                <Link
                    href={backHref}
                    onClick={aoVoltar}
                    className="touch-target flex shrink-0 items-center gap-1 font-mono text-[11px] font-bold text-muted transition-colors hover:text-foreground"
                >
                    <ChevronLeft size={13} />
                    <span className="hidden max-w-[16rem] truncate sm:inline">{rotuloDoVoltar}</span>
                </Link>

                {tagLabel && (
                    <>
                        <span className="text-border/50 text-[11px] shrink-0 hidden sm:inline">|</span>
                        {tagHref ? (
                            <Link href={tagHref}
                                className="hidden shrink-0 font-mono text-[10px] font-black uppercase tracking-widest transition-opacity hover:opacity-80 sm:inline"
                                style={{ color: tagColor ?? 'inherit' }}>
                                {tagLabel}
                            </Link>
                        ) : (
                            <span
                                className="hidden shrink-0 font-mono text-[10px] font-black uppercase tracking-widest sm:inline"
                                style={{ color: tagColor ?? 'inherit' }}>
                                {tagLabel}
                            </span>
                        )}
                    </>
                )}

                <span className="text-border/50 text-[11px] shrink-0 hidden sm:inline">|</span>

                <span className="min-w-0 flex-1 truncate text-[12px] font-bold tracking-[-0.01em] text-foreground/80">
                    {title}
                </span>

                <div className="flex shrink-0 items-center gap-1">
                    {actions}
                    <div className="origin-right">
                        <CompartilharBotao url={pageUrl} title={title} size="sm" menuAlign="end" />
                    </div>
                </div>
            </div>

            {/* Desktop · linha 2: section anchors */}
            {hasAnchors && (
                <div
                    ref={navRef}
                    className={`items-center gap-1 overflow-x-auto border-t border-border/40 px-[max(1rem,calc((100vw-1200px)/2))] scrollbar-none ${fixa ? 'flex py-0.5' : 'hidden py-1 lg:flex'} ${vidro ? 'bg-white/75 backdrop-blur-md backdrop-saturate-150 dark:bg-background/70' : ''}`}
                >
                    {pageAnchors.map(anchor => {
                        const isActive = activeAnchor === anchor.href
                        return (
                            <a
                                key={anchor.href}
                                href={anchor.href}
                                data-anchor={anchor.href}
                                className={`
                                    touch-target flex shrink-0 items-center rounded-full px-3.5 py-1.5 font-mono text-[10px] font-black uppercase tracking-[0.12em]
                                    border transition-colors duration-150 whitespace-nowrap
                                    ${isActive
                                        ? 'border-accent/35 bg-white text-accent shadow-[0_1px_0_rgba(0,0,0,0.04)] dark:bg-surface'
                                        : `border-transparent hover:border-border/70 hover:bg-white hover:text-foreground dark:hover:bg-surface ${vidro ? 'text-foreground/70' : 'text-muted'}`}
                                `}
                            >
                                {anchor.label}
                            </a>
                        )
                    })}
                </div>
            )}
            {temPainel && painel && (
                <>
                    <button type="button" tabIndex={-1} aria-label={tc('common.close')} onClick={() => setPainel(false)} className="pointer-events-auto fixed inset-0 -z-10 cursor-default bg-black/40" />
                    <div className="pointer-events-auto absolute inset-x-0 top-full max-h-[60vh] overflow-y-auto rounded-b-2xl border-b border-border bg-background p-4 shadow-xl">
                        {sugestoes && destaque && (
                            <div className="mb-4">
                                <p className="flex items-center justify-between gap-3 font-mono text-[10.5px] font-black uppercase tracking-[0.14em] text-muted">
                                    <span className="min-w-0 truncate">{sugestoes.origem ? `${t('proximoNaLista')} · ${sugestoes.origem.rotulo}` : destaque.texto}</span>
                                    {sugestoes.origem && <Link href={sugestoes.origem.href} className="shrink-0 font-sans text-[12px] font-semibold normal-case tracking-normal text-foreground underline underline-offset-2">{t('verLista')} →</Link>}
                                </p>
                                <Link href={destaque.href} data-motivo={destaque.motivo} className="group mt-2.5 flex items-center gap-3.5 rounded-2xl border border-accent/30 bg-accent/10 p-3 transition-colors hover:border-accent">
                                    {destaque.foto ? <Image src={destaque.foto} alt="" width={64} height={64} className="shrink-0 rounded-full object-cover object-top ring-2 ring-background" style={{ width: 64, height: 64 }} /> : <span aria-hidden className="h-16 w-16 shrink-0 rounded-full bg-surface ring-2 ring-background" />}
                                    <span className="min-w-0">
                                        <span className="block truncate font-[family-name:var(--font-playfair)] text-[20px] font-semibold leading-tight">{destaque.nome}</span>
                                        {destaque.papel && <span className="mt-0.5 block truncate text-[12.5px] text-muted">{destaque.papel}</span>}
                                    </span>
                                    <span aria-hidden className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-a11y text-white transition-transform group-hover:translate-x-0.5"><ChevronRight size={18} /></span>
                                </Link>
                                {carrossel.length > 0 && (
                                    <>
                                        <p className="mt-4 font-mono text-[10.5px] font-black uppercase tracking-[0.14em] text-muted">{sugestoes.origem ? carrossel[0].texto : t('tambem')}</p>
                                        <ul className="-mx-4 mt-2.5 flex gap-3.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
                                            {carrossel.map(v => (
                                                <li key={v.href} className="w-[64px] shrink-0">
                                                    <Link href={v.href} data-motivo={v.motivo} className="block text-center">
                                                        {v.foto ? <Image src={v.foto} alt="" width={56} height={56} className="mx-auto rounded-full object-cover object-top ring-2 ring-background outline outline-1 outline-border" style={{ width: 56, height: 56 }} /> : <span aria-hidden className="mx-auto block h-14 w-14 rounded-full bg-surface" />}
                                                        <span className="mt-1.5 block text-[11.5px] font-semibold leading-tight [overflow-wrap:anywhere] line-clamp-2">{v.nome}</span>
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </>
                                )}
                            </div>
                        )}
                        {irmaos && irmaos.itens.length > 0 && (
                            <>
                        <p className="mb-2 font-mono text-[11px] font-black uppercase tracking-widest text-muted">{t('outrosDoGrupo', { grupo: irmaos.grupo })}</p>
                        <ul className="flex flex-wrap gap-2">
                            {irmaos.itens.map(i => (
                                <li key={i.href}><Link href={i.href} className="touch-target inline-flex items-center rounded-lg border border-border px-3 text-[13px] font-semibold hover:border-accent hover:text-accent">{i.label}</Link></li>
                            ))}
                        </ul>
                            </>
                        )}
                        <Link href={backHref} className="mt-3 inline-flex text-[13px] font-bold underline underline-offset-2">{t('verTodos', { secao: backLabel })} →</Link>
                        <div className="mt-4 grid grid-cols-2 gap-2">
                            <button type="button" onClick={sharePage} className="touch-target flex items-center justify-center gap-1.5 rounded-full border border-border-strong text-[13px] font-semibold text-foreground hover:border-foreground">
                                {shared ? <Check size={14} aria-hidden /> : <Share2 size={14} aria-hidden />} {shared ? t('shared') : t('share')}
                            </button>
                        <button type="button" onClick={() => setPainel(false)} className="touch-target flex items-center justify-center gap-1.5 rounded-full border border-border-strong text-[13px] font-semibold text-foreground hover:border-foreground">
                            <X size={14} aria-hidden /> {tc('common.close')}
                        </button>
                        </div>
                    </div>
                </>
            )}
        </div>
        </BarraAncorada>
        {fixa && (
            // O espaçador também carrega o compartilhar: fica no canto da foto da ficha (que começa por trás das abas),
            // logo abaixo da linha de abas, sem exigir mudança em cada hero.
            <div className="relative" style={{ height: ALTURA_INICIAL }}>
                <button
                    type="button"
                    onClick={sharePage}
                    aria-label={shared ? t('shared') : t('share')}
                    style={{ top: 'calc(100% + var(--reading-bar-abas-h, 44px) + 10px)' }}
                    className="absolute right-3 z-40 flex h-9 items-center justify-center gap-1.5 rounded-full bg-white/80 pl-3 pr-3.5 text-[12px] font-semibold text-neutral-900 shadow-md ring-1 ring-black/10 backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent dark:bg-black/55 dark:text-white dark:ring-white/20 dark:hover:bg-black/70"
                >
                    {shared ? <Check size={15} aria-hidden /> : <Share2 size={15} aria-hidden />}
                    <span>{shared ? tc('share.copied') : tc('share.label')}</span>
                </button>
            </div>
        )}
        </>
    )
}
