'use client'

import { useEffect } from 'react'
import { redeDoLink, SCRIPT_DA_REDE, type RedeSocial } from '@/lib/blog/embedsSociais'

type Janela = Window & {
    twttr?: { widgets?: { load: (el?: Element) => void } }
    instgrm?: { Embeds?: { process: () => void } }
}

const carregados = new Set<RedeSocial>()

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
                if (rede) ativar(rede, e.target)
            }
        }, { rootMargin: '400px 0px' })
        figuras.forEach((f) => obs.observe(f))
        return () => obs.disconnect()
    }, [])
    return null
}
