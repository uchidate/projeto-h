'use client'

import { useEffect, useMemo, useState } from 'react'

export type Titulo = { id: string; text: string; level: 2 | 3 }

/** "Referências" não é parte da leitura: sai dos passos e marca onde o texto acaba. */
export const ehReferencias = (t: Titulo) => /^\s*(refer[eê]ncias|references|fontes)\b/i.test(t.text)

/** Linha de leitura, em px abaixo do topo da janela (abaixo do cabeçalho fixo). */
const LINHA = 180

export type Posicao = {
    /** Passo atual; -1 antes da primeira seção. */
    atual: number
    /** 0 a 1 dentro da seção atual. */
    secao: number
    /** 0 a 1 do texto todo, sem as referências. */
    total: number
}

/** Onde o leitor está: puro, para teste. `topos` são as posições das seções e `fim` onde o texto acaba. */
export function posicaoNaLeitura(topos: number[], fim: number, linha: number): Posicao {
    const entre = (v: number) => Math.min(1, Math.max(0, v))
    let atual = -1
    topos.forEach((topo, i) => { if (topo <= linha) atual = i })
    const proximo = atual + 1 < topos.length ? topos[atual + 1] : fim
    return {
        atual,
        secao: atual < 0 ? 0 : entre((linha - topos[atual]) / Math.max(1, proximo - topos[atual])),
        total: topos.length ? entre((linha - topos[0]) / Math.max(1, fim - topos[0])) : 0,
    }
}

/** O artigo é renderizado duas vezes (celular e computador): vale a cópia visível. */
function visivel(id: string): HTMLElement | null {
    for (const el of document.querySelectorAll<HTMLElement>(`[id="${CSS.escape(id)}"]`)) if (el.offsetHeight > 0) return el
    return null
}

export function useGuiaDeLeitura(headings: Titulo[]) {
    const passos = useMemo(() => headings.filter(h => !ehReferencias(h)), [headings])
    const referencias = useMemo(() => headings.find(ehReferencias) ?? null, [headings])
    const [posicao, setPosicao] = useState<Posicao>({ atual: -1, secao: 0, total: 0 })

    useEffect(() => {
        if (passos.length < 2) return
        let quadro = 0
        const medir = () => {
            quadro = 0
            const alturas = passos.map(p => visivel(p.id)).filter((el): el is HTMLElement => el !== null)
            if (alturas.length !== passos.length) return
            const topos = alturas.map(el => el.getBoundingClientRect().top)
            const depois = referencias ? visivel(referencias.id) : null
            const artigo = alturas[0].closest('.wp-article-content')
            const fim = depois?.getBoundingClientRect().top ?? artigo?.getBoundingClientRect().bottom ?? topos[topos.length - 1] + window.innerHeight
            const nova = posicaoNaLeitura(topos, fim, LINHA)
            // Só redesenha quando muda o que se vê (passo ou 2% de avanço).
            setPosicao(antes => antes.atual === nova.atual && Math.abs(antes.secao - nova.secao) < 0.02 && Math.abs(antes.total - nova.total) < 0.02 ? antes : nova)
        }
        const aoRolar = () => { if (!quadro) quadro = requestAnimationFrame(medir) }
        medir()
        window.addEventListener('scroll', aoRolar, { passive: true })
        window.addEventListener('resize', aoRolar)
        return () => {
            window.removeEventListener('scroll', aoRolar)
            window.removeEventListener('resize', aoRolar)
            if (quadro) cancelAnimationFrame(quadro)
        }
    }, [passos, referencias])

    return { passos, referencias, ...posicao }
}

/** "3 min de leitura" antes de começar, "faltam 2 min" no meio e "leitura concluída" no fim. */
export function tempoRestante(minutos: number | undefined, total: number): string | null {
    if (!minutos) return null
    if (total <= 0) return `${minutos} min de leitura`
    if (total >= 0.97) return 'leitura concluída'
    const falta = Math.max(1, Math.ceil(minutos * (1 - total)))
    return falta === 1 ? 'falta 1 min' : `faltam ${falta} min`
}
