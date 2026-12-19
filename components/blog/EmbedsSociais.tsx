'use client'

import { useEffect } from 'react'
import { codigoDoReel, redeDoLink, SCRIPT_DA_REDE, urlDoEmbedDoReel, type RedeSocial } from '@/lib/blog/embedsSociais'

type Janela = Window & {
    twttr?: { widgets?: { load: (el?: Element) => void } }
    instgrm?: { Embeds?: { process: () => void } }
}

const carregados = new Set<RedeSocial>()

/** Reel: iframe oficial com altura pela largura do bloco (ver `figure.oc-social--reel` em globals.css); a citação com o link fica oculta. */
function montarReel(figura: Element, codigo: string) {
    if (figura.querySelector('iframe')) return
    const iframe = document.createElement('iframe')
    iframe.src = urlDoEmbedDoReel(codigo)
    iframe.title = 'Reel do Instagram'
    iframe.loading = 'lazy'
    iframe.allowFullscreen = true
    iframe.setAttribute('scrolling', 'no')
    figura.classList.add('oc-social--reel')
    figura.querySelector('blockquote')?.setAttribute('hidden', '')
    figura.appendChild(iframe)
}

function ativar(rede: RedeSocial, figura: Element) {
    const w = window as Janela
    if (carregados.has(rede)) {
        if (rede === 'x') w.twttr?.widgets?.load(figura)
        if (rede === 'instagram') w.instgrm?.Embeds?.process()
        if (rede === 'tiktok') recarregarTikTok()
        return
    }
    carregados.add(rede)
    const s = document.createElement('script')
    s.src = SCRIPT_DA_REDE[rede]
    s.async = true
    document.body.appendChild(s)
}

/** O script do TikTok só varre a página ao carregar: um post novo pede o script de novo. */
function recarregarTikTok() {
    const s = document.createElement('script')
    s.src = SCRIPT_DA_REDE.tiktok
    s.async = true
    document.body.appendChild(s)
}

/**
 * Posts de X, Instagram e TikTok do artigo (`figure.oc-social`): o script da rede só entra
 * a 400 px da tela. Antes disso, e se o script falhar, fica a citação com o link do post.
 */
export function EmbedsSociais() {
    useEffect(() => {
        const figuras = Array.from(document.querySelectorAll<HTMLElement>('figure.oc-social'))
        if (!figuras.length || typeof IntersectionObserver === 'undefined') return
        const obs = new IntersectionObserver((entradas) => {
            for (const e of entradas) {
                if (!e.isIntersecting) continue
                obs.unobserve(e.target)
                const href = e.target.querySelector('a[href]')?.getAttribute('href') ?? ''
                const rede = redeDoLink(href)
                const reel = codigoDoReel(href)
                if (reel) montarReel(e.target, reel)
                else if (rede) ativar(rede, e.target)
            }
        }, { rootMargin: '400px 0px' })
        figuras.forEach((f) => obs.observe(f))
        return () => obs.disconnect()
    }, [])
    return null
}
