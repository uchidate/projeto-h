'use client'

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { trackBlogSaibaMais } from '@/lib/analytics'
import { CHAVE_RETOMAR } from '@/lib/artists/retomar'

/** Abaixo disso (lg do Tailwind) o texto abre cortado; no desktop corre inteiro. */
const CELULAR = '(max-width: 1023px)'
/** Quanto do texto seguinte ao anúncio fica à mostra: umas três linhas, sumindo no degradê. */
const TEXTO_DEPOIS_DO_ANUNCIO = 140
/** Sem anúncio no corpo, onde cortar. */
const ALTURA_SEM_ANUNCIO = 760
/** Se o que sobraria escondido for menos que isto, o texto corre inteiro: um botão para três linhas é só atrito. */
const MINIMO_ESCONDIDO = 220

interface Props {
    children: React.ReactNode
    slug?: string
}

/**
 * Corta o corpo do artigo no celular logo depois do primeiro anúncio, com um pouco de texto
 * esmaecido e o botão "Leia mais" (o desenho dos portais grandes: o leitor passa pelo anúncio,
 * vê o começo do texto seguinte e só abre se quiser).
 *
 * O texto inteiro fica no HTML do servidor e no DOM: o corte é só visual (altura máxima +
 * overflow), e só passa a valer depois da hidratação, para quem não roda JS ler tudo.
 *
 * Abre sozinho quando o leitor vai a um trecho escondido: link de âncora (índice do artigo,
 * `#titulo` na URL) ou "continuar de onde parou".
 */
export function BlogMobileReadMore({ children, slug }: Props) {
    const t = useTranslations('client.leiaMais')
    const [aberto, setAberto] = useState(false)
    const [altura, setAltura] = useState<number | null>(null)
    const caixa = useRef<HTMLDivElement>(null)
    const miolo = useRef<HTMLDivElement>(null)
    const irPara = useRef<string | null>(null)
    const id = useId()

    const medir = useCallback(() => {
        const el = miolo.current
        if (!el || typeof window.matchMedia !== 'function' || !window.matchMedia(CELULAR).matches) {
            setAltura(null)
            return
        }
        const topo = el.getBoundingClientRect().top
        const anuncio = Array.from(el.querySelectorAll<HTMLElement>('[data-ad-layout]'))
            .find(a => a.getClientRects().length > 0)
        const corte = anuncio
            ? anuncio.getBoundingClientRect().bottom - topo + TEXTO_DEPOIS_DO_ANUNCIO
            : ALTURA_SEM_ANUNCIO
        setAltura(el.scrollHeight - corte < MINIMO_ESCONDIDO ? null : Math.round(corte))
    }, [])

    useEffect(() => {
        if (aberto) return
        medir()
        const el = miolo.current
        const observador = typeof ResizeObserver === 'function' && el ? new ResizeObserver(medir) : null
        if (observador && el) observador.observe(el)
        window.addEventListener('resize', medir)
        return () => {
            observador?.disconnect()
            window.removeEventListener('resize', medir)
        }
    }, [aberto, medir])

    // Âncoras para dentro do texto escondido, e "continuar de onde parou".
    useEffect(() => {
        if (aberto) return
        const abrirPara = (alvo: string | null) => { irPara.current = alvo; setAberto(true) }
        const alvoDaAncora = (hash: string) => {
            const nome = decodeURIComponent(hash.replace(/^#/, ''))
            const el = nome ? document.getElementById(nome) : null
            return el && miolo.current?.contains(el) ? nome : null
        }
        const aoClicar = (e: MouseEvent) => {
            const link = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
            const alvo = link && alvoDaAncora(link.hash)
            if (alvo) { e.preventDefault(); abrirPara(alvo) }
        }
        const aoMudarHash = () => { const alvo = alvoDaAncora(window.location.hash); if (alvo) abrirPara(alvo) }
        try {
            if (slug && window.sessionStorage.getItem(CHAVE_RETOMAR) === slug) { abrirPara(null); return }
        } catch { /* sem armazenamento de sessão */ }
        aoMudarHash()
        document.addEventListener('click', aoClicar, true)
        window.addEventListener('hashchange', aoMudarHash)
        return () => {
            document.removeEventListener('click', aoClicar, true)
            window.removeEventListener('hashchange', aoMudarHash)
        }
    }, [aberto, slug])

    // Depois de abrir por uma âncora, leva o leitor ao trecho (o clique foi contido e o navegador não rolou).
    useLayoutEffect(() => {
        if (!aberto || !irPara.current) return
        const alvo = document.getElementById(irPara.current)
        irPara.current = null
        if (caixa.current) caixa.current.scrollTop = 0
        alvo?.scrollIntoView({ block: 'start' })
    }, [aberto])

    const cortado = !aberto && altura !== null

    return (
        <div>
            <div
                ref={caixa}
                id={id}
                data-leia-mais={cortado ? 'fechado' : 'aberto'}
                className="relative overflow-hidden"
                style={cortado ? { maxHeight: altura } : undefined}
            >
                <div ref={miolo}>{children}</div>
                {cortado && (
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
                        style={{ background: 'linear-gradient(to bottom, transparent, var(--color-bg))' }}
                    />
                )}
            </div>

            {cortado && (
                <div className="flex justify-center pb-6 pt-2 lg:hidden">
                    <button
                        type="button"
                        aria-expanded={false}
                        aria-controls={id}
                        onClick={() => { setAberto(true); trackBlogSaibaMais(slug) }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-8 py-2.5 text-lg text-foreground shadow-sm transition-colors active:opacity-80"
                    >
                        {t('botao')}
                        <ChevronDown className="h-5 w-5 text-muted" aria-hidden="true" />
                    </button>
                </div>
            )}
        </div>
    )
}
