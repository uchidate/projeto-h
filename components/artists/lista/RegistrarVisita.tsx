'use client'

import { useEffect } from 'react'
import { useLocale } from 'next-intl'
import { interpretarRecentes, lerRecentesCru, pelaMetade, registrarLeitura, registrarVisita, type Recente } from '@/lib/artists/recentes'
import { CHAVE_RETOMAR } from '@/lib/artists/retomar'
import { podeGuardarHistorico } from '@/lib/consent'

/**
 * O corpo do artigo. Com o "Leia mais" fechado, o `article` fica curto (o texto está cortado por
 * altura máxima): mede-se o miolo, que mantém a altura inteira, ou o progresso marcaria 100% logo
 * no corte.
 */
const corpo = () => {
    const artigo = document.querySelector<HTMLElement>('article.wp-article-content')
    return artigo?.querySelector<HTMLElement>('[data-leia-mais] > div') ?? artigo
}

/**
 * Na ficha ou matéria: guarda a visita no navegador para a faixa "Continue de onde parou". Na matéria,
 * acompanha até onde a leitura chegou e, se a pessoa veio da faixa, leva de volta ao ponto.
 */
export function RegistrarVisita({ item }: { item: Recente }) {
    const { slug, nome, foto, papel, tipo, categoria } = item
    const idioma = useLocale()
    useEffect(() => {
        if (!podeGuardarHistorico()) return
        registrarVisita({ slug, nome, foto, papel, idioma, ...(tipo ? { tipo } : {}), ...(categoria ? { categoria } : {}) })
        if (tipo !== 'artigo') return

        let quadro = 0
        let ultimo = 0
        const medir = () => {
            quadro = 0
            const el = corpo()
            if (!el) return
            const { top, height } = el.getBoundingClientRect()
            const lido = height > 0 ? Math.min(100, Math.max(0, ((window.innerHeight - top) / height) * 100)) : 0
            // De 5 em 5 pontos (e no fim): não regrava a cada pixel.
            if (lido >= ultimo + 5 || (lido === 100 && ultimo < 100)) {
                ultimo = lido
                registrarLeitura(slug, lido)
            }
        }
        const aoRolar = () => { quadro ||= window.requestAnimationFrame(medir) }
        window.addEventListener('scroll', aoRolar, { passive: true })

        let espera = 0
        try {
            const salvo = interpretarRecentes(lerRecentesCru()).find(r => r.slug === slug && r.tipo === 'artigo')
            if (window.sessionStorage.getItem(CHAVE_RETOMAR) === slug && salvo && pelaMetade(salvo)) {
                // Um instante para as imagens de cima assentarem.
                espera = window.setTimeout(() => {
                    window.sessionStorage.removeItem(CHAVE_RETOMAR)
                    const el = corpo()
                    if (!el) return
                    const { top, height } = el.getBoundingClientRect()
                    window.scrollTo({ top: window.scrollY + top + (height * salvo.lido!) / 100 - window.innerHeight * 0.75, behavior: 'smooth' })
                }, 600)
            }
        } catch { /* sem armazenamento de sessão: abre do começo */ }

        return () => {
            window.removeEventListener('scroll', aoRolar)
            window.cancelAnimationFrame(quadro)
            window.clearTimeout(espera)
        }
    }, [slug, nome, foto, papel, tipo, categoria, idioma])
    return null
}
