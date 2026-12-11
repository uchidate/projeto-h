'use client'

import { useEffect, useRef } from 'react'
import type { Clima } from '@/lib/movimento/trilha'
import estilo from './Trilha.module.css'

const FUNDOS: Record<Clima, string> = {
    noite: 'radial-gradient(120% 80% at 50% 0%,#2c1f63,#07061a 70%)',
    neve: 'linear-gradient(#233a63,#0b1224 75%)',
    natal: 'radial-gradient(100% 70% at 50% 100%,#7a3b12,#190b08 70%)',
    petalas: 'linear-gradient(#5b1f3d,#1d0a18 80%)',
    chuva: 'linear-gradient(#17313f,#05090d 75%)',
}
const QUANTAS: Record<Clima, number> = { noite: 150, neve: 130, natal: 45, petalas: 38, chuva: 170 }

/** O fundo e o que cai do céu: muda com a faixa na tela e se agita enquanto a música toca. */
export function CeuDaTrilha({ clima, soando }: { clima: Clima; soando: boolean }) {
    const tela = useRef<HTMLCanvasElement>(null)
    const agitado = useRef(soando)
    useEffect(() => { agitado.current = soando }, [soando])

    useEffect(() => {
        const c = tela.current
        const x = c?.getContext?.('2d')
        if (!c || !x) return
        const largura = (c.width = c.clientWidth)
        const altura = (c.height = c.clientHeight)
        const sorteio = (a: number, b: number) => a + Math.random() * (b - a)
        const gotas = Array.from({ length: QUANTAS[clima] }, () => ({ x: sorteio(0, largura), y: sorteio(0, altura), z: sorteio(0.3, 1), f: sorteio(0, 6.3) }))
        let quadro = 0
        const desenhar = (t: number) => {
            x.clearRect(0, 0, largura, altura)
            const v = agitado.current ? 1.7 : 1
            const batida = agitado.current ? 1 + Math.sin(t / 240) * 0.22 : 1
            for (const g of gotas) {
                x.beginPath()
                if (clima === 'noite') {
                    x.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin((t / 900) * v + g.f)); x.fillStyle = '#fff'
                    x.arc(g.x, g.y, g.z * 1.6 * batida, 0, 7); x.fill()
                } else if (clima === 'neve') {
                    g.y += g.z * 1.1 * v; g.x += Math.sin(t / 1200 + g.f) * 0.5; x.globalAlpha = g.z; x.fillStyle = '#fff'
                    x.arc(g.x, g.y, g.z * 3.4 * batida, 0, 7); x.fill()
                } else if (clima === 'natal') {
                    g.y -= g.z * 0.35 * v
                    const raio = g.z * 26 * batida
                    const brilho = x.createRadialGradient(g.x, g.y, 0, g.x, g.y, raio)
                    brilho.addColorStop(0, 'rgba(255,200,110,.75)'); brilho.addColorStop(1, 'rgba(255,170,60,0)')
                    x.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t / 800 + g.f)); x.fillStyle = brilho
                    x.arc(g.x, g.y, raio, 0, 7); x.fill()
                } else if (clima === 'petalas') {
                    g.y += g.z * 1.2 * v; g.x += Math.sin(t / 700 + g.f) * 1.3; x.globalAlpha = g.z * 0.85; x.fillStyle = '#ffc2d4'
                    x.ellipse(g.x, g.y, g.z * 9 * batida, g.z * 5, t / 900 + g.f, 0, 7); x.fill()
                } else {
                    g.y += g.z * 13 * v; g.x -= g.z * 2; x.globalAlpha = g.z * 0.5; x.strokeStyle = '#bfe6ff'; x.lineWidth = 1
                    x.moveTo(g.x, g.y); x.lineTo(g.x - 3, g.y + g.z * 20); x.stroke()
                }
                if (g.y > altura + 30) { g.y = -20; g.x = sorteio(0, largura) }
                if (g.y < -30) { g.y = altura + 20; g.x = sorteio(0, largura) }
                if (g.x < -20) g.x = largura + 10
            }
            quadro = requestAnimationFrame(desenhar)
        }
        quadro = requestAnimationFrame(desenhar)
        return () => cancelAnimationFrame(quadro)
    }, [clima])

    return (
        <div className={estilo.ceu} aria-hidden="true">
            {(Object.keys(FUNDOS) as Clima[]).map(k => <div key={k} className={`${estilo.fundo} ${k === clima ? estilo.aceso : ''}`} style={{ background: FUNDOS[k] }} />)}
            <canvas ref={tela} />
        </div>
    )
}
