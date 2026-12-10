'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Animações das partes de texto das páginas em movimento.
 *
 * Regra comum: o HTML sai do servidor já legível (busca, leitor de tela, sem JS) e só depois o
 * navegador esconde o que ainda vai entrar. Com "reduzir movimento" ligado, nada se mexe.
 */
const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const limitar = (v: number) => Math.min(1, Math.max(0, v))

/** Chama `desenhar` a cada rolagem, no ritmo da tela. */
function aoRolar(desenhar: () => void) {
    let pedido = 0
    const acordar = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; desenhar() }) }
    acordar()
    window.addEventListener('scroll', acordar, { passive: true })
    window.addEventListener('resize', acordar)
    return () => {
        cancelAnimationFrame(pedido)
        window.removeEventListener('scroll', acordar)
        window.removeEventListener('resize', acordar)
    }
}

/** Entra deslizando quando chega na tela. `atraso` (ms) escalona itens vizinhos. */
export function Revelar({ children, atraso = 0, de = 'baixo', className = '' }: { children: ReactNode; atraso?: number; de?: 'baixo' | 'esquerda' | 'direita'; className?: string }) {
    const ref = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const el = ref.current
        if (!el || semMovimento() || el.getBoundingClientRect().top < window.innerHeight * 0.9) return
        const origem = { baixo: 'translateY(48px) scale(.97)', esquerda: 'translateX(-56px)', direita: 'translateX(56px)' }[de]
        el.style.opacity = '0'
        el.style.transform = origem
        const ver = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return
            ver.disconnect()
            el.style.transition = `opacity .8s ease ${atraso}ms, transform .9s cubic-bezier(.2,.8,.2,1) ${atraso}ms`
            el.style.opacity = '1'
            el.style.transform = 'none'
        }, { rootMargin: '0px 0px -8% 0px' })
        ver.observe(el)
        return () => ver.disconnect()
    }, [atraso, de])
    return <div ref={ref} className={className}>{children}</div>
}

/** "1,8 mi", "33", "100 mi" contam do zero. Datas e ordinais ("1º", "08/08/2016") ficam como estão. */
export function Contador({ valor }: { valor: string }) {
    const ref = useRef<HTMLSpanElement>(null)
    useEffect(() => {
        const el = ref.current
        const partes = /^(\d+(?:,\d+)?)(\s?(?:mi|bi|mil)?\+?)$/.exec(valor)
        if (!el || !partes || semMovimento()) return
        const final = Number(partes[1].replace(',', '.'))
        const casas = partes[1].split(',')[1]?.length ?? 0
        let pedido = 0
        const ver = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return
            ver.disconnect()
            const inicio = performance.now()
            const passo = (agora: number) => {
                const t = limitar((agora - inicio) / 1600)
                el.textContent = (final * (1 - (1 - t) ** 3)).toFixed(casas).replace('.', ',') + partes[2]
                if (t < 1) pedido = requestAnimationFrame(passo)
            }
            pedido = requestAnimationFrame(passo)
        }, { threshold: 0.6 })
        ver.observe(el)
        return () => { ver.disconnect(); cancelAnimationFrame(pedido); el.textContent = valor }
    }, [valor])
    return <span ref={ref} className="tabular-nums">{valor}</span>
}

/** As palavras acendem conforme a leitura desce. */
export function TextoQueAcende({ texto, className = '' }: { texto: string; className?: string }) {
    const ref = useRef<HTMLParagraphElement>(null)
    useEffect(() => {
        const el = ref.current
        if (!el || semMovimento()) return
        const palavras = Array.from(el.querySelectorAll('span'))
        return aoRolar(() => {
            const r = el.getBoundingClientRect()
            const p = limitar((window.innerHeight * 0.85 - r.top) / (r.height + window.innerHeight * 0.3))
            palavras.forEach((s, i) => { s.style.opacity = String(0.15 + 0.85 * limitar(p * palavras.length - i)) })
        })
    }, [])
    return <p ref={ref} className={className}>{texto.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
}

/** Palavras gigantes que correm de lado conforme a rolagem. */
export function FaixaGigante({ palavras }: { palavras: string[] }) {
    const ref = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const el = ref.current
        if (!el || semMovimento()) return
        const linhas = Array.from(el.children) as HTMLElement[]
        return aoRolar(() => {
            const p = limitar(1 - el.getBoundingClientRect().bottom / (window.innerHeight + el.offsetHeight))
            linhas.forEach((l, i) => { l.style.transform = `translateX(${i % 2 ? -45 + p * 40 : -p * 40}%)` })
        })
    }, [])
    const fila = Array.from({ length: 4 }, () => palavras.join(' ✦ ')).join(' ✦ ')
    return (
        <div ref={ref} aria-hidden className="select-none overflow-hidden py-8 text-[17vw] font-black uppercase leading-[0.95] tracking-[-0.04em] sm:text-[120px]">
            <div className="whitespace-nowrap text-accent">{fila}</div>
            <div className="whitespace-nowrap text-transparent [-webkit-text-stroke:1.5px_var(--color-accent)]">{fila}</div>
        </div>
    )
}

/** Linha vertical que se preenche enquanto os capítulos passam. */
export function LinhaQuePreenche({ children }: { children: ReactNode }) {
    const ref = useRef<HTMLDivElement>(null)
    const cheia = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const el = ref.current
        const barra = cheia.current
        if (!el || !barra || semMovimento()) return
        return aoRolar(() => {
            const r = el.getBoundingClientRect()
            barra.style.transform = `scaleY(${limitar((window.innerHeight * 0.65 - r.top) / r.height)})`
        })
    }, [])
    return (
        <div ref={ref} className="relative pl-8 sm:pl-12">
            <div aria-hidden className="absolute bottom-0 left-1 top-1 w-[3px] rounded bg-border" />
            <div ref={cheia} aria-hidden className="absolute bottom-0 left-1 top-1 w-[3px] origin-top rounded bg-accent" />
            {children}
        </div>
    )
}

/** A rolagem para baixo vira um passeio para o lado. Com "reduzir movimento", é uma fileira que se arrasta. */
export function CarrosselNaRolagem({ titulo, children }: { titulo: ReactNode; children: ReactNode }) {
    const secao = useRef<HTMLElement>(null)
    const janela = useRef<HTMLDivElement>(null)
    const trilho = useRef<HTMLUListElement>(null)
    useEffect(() => {
        const s = secao.current
        const j = janela.current
        const t = trilho.current
        if (!s || !j || !t || semMovimento()) return
        j.style.overflowX = 'hidden'
        const medir = () => Math.max(0, t.scrollWidth - j.clientWidth)
        s.style.height = `${medir() + window.innerHeight}px`
        return aoRolar(() => {
            const sobra = medir()
            const r = s.getBoundingClientRect()
            t.style.transform = `translateX(${-sobra * limitar(-r.top / (r.height - window.innerHeight))}px)`
        })
    }, [])
    return (
        <section ref={secao} className="relative bg-[#0b0908] text-white">
            <div className="sticky top-0 flex min-h-svh flex-col justify-center overflow-hidden py-10">
                <div className="page-wrap">{titulo}</div>
                <div ref={janela} className="page-wrap mt-7 overflow-x-auto">
                    <ul ref={trilho} className="flex w-max gap-4 will-change-transform">{children}</ul>
                </div>
            </div>
        </section>
    )
}
