'use client'

import { Anton } from 'next/font/google'
import { useEffect, useRef, useState } from 'react'
import { ordemDeCarga, usaRecorte, type Capitulo, type Filme, type Trecho } from '@/lib/movimento/paginas'

const anton = Anton({ weight: '400', subsets: ['latin'], display: 'swap' })

const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const suave = (v: number) => { const x = limitar(v); return x * x * (3 - 2 * x) }

/** Canvas preso à tela: a posição da rolagem escolhe o quadro, com inércia, e a pessoa fica na frente do nome. */
export function FilmeNaRolagem({ pagina, trecho, cheio, capitulo }: { pagina: Filme; trecho?: Trecho; cheio?: boolean; capitulo?: Capitulo & { numero: number; total: number } }) {
    // Num trecho o vídeo é um quadro dentro da página (com margem e cantos), a não ser que peça a tela toda.
    const emQuadro = !!trecho && !cheio
    const emCapitulo = !!capitulo
    const de = trecho?.de ?? 0
    const ate = trecho?.ate ?? 1
    const secao = useRef<HTMLElement>(null)
    const tela = useRef<HTMLCanvasElement>(null)
    const barra = useRef<HTMLDivElement>(null)
    const dica = useRef<HTMLParagraphElement>(null)
    const nome = useRef<HTMLDivElement>(null)
    const legendas = useRef<(HTMLDivElement | null)[]>([])
    const [carregado, setCarregado] = useState(0)
    const [pronto, setPronto] = useState(false)

    useEffect(() => {
        const canvas = tela.current
        const g = canvas?.getContext('2d')
        if (!canvas || !g) return
        const mini = document.createElement('canvas')
        const mg = mini.getContext('2d')!
        const { total, centros, cortes } = pagina.quadros
        const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const economia = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
        const fotos: (HTMLImageElement | undefined)[] = []
        const recortes: (HTMLImageElement | undefined)[] = []
        let vivo = true
        let atual = de
        let parado = true
        let pedido = 0

        const baixar = (src: string) => new Promise<HTMLImageElement | undefined>(ok => {
            const img = new Image()
            img.onload = () => ok(img)
            img.onerror = () => ok(undefined)
            img.src = src
        })
        const carregarQuadro = async (i: number) => {
            const nome = `${String(i + 1).padStart(4, '0')}.webp`
            const [foto, recorte] = await Promise.all([
                baixar(`${pagina.imagens}/q/${nome}`),
                usaRecorte(i / (total - 1), pagina.palcos) ? baixar(`${pagina.imagens}/r/${nome}`) : undefined,
            ])
            fotos[i] = foto
            recortes[i] = recorte
        }

        /** Quadro já baixado mais perto de `i`, andando no sentido `passo`. */
        const vizinho = (i: number, passo: 1 | -1) => {
            for (let k = i; k >= 0 && k < total; k += passo) if (fotos[k]) return k
            return -1
        }

        // Onde o quadro cai na tela: no celular em pé, o enquadramento segue o centro da pessoa.
        const caixa = (i: number, zoom: number): [number, number, number, number] => {
            const { width: W, height: H } = canvas
            const img = fotos[i]!
            const z = Math.max(W / img.width, H / img.height) * zoom
            const w = img.width * z
            const h = img.height * z
            return [limitar(W / 2 - w * centros[i], Math.min(0, W - w), 0), (H - h) * 0.35, w, h]
        }

        // O nome do capítulo está na tela desde o primeiro quadro e sai quando a rolagem anda.
        const naAbertura = (p: number) => emCapitulo ? 1 - suave(((p - de) / (ate - de) - 0.07) / 0.06) : 0

        const pintar = (p: number) => {
            const { width: W, height: H } = canvas
            const emPe = H > W
            const pos = p * (total - 1)
            let i = vizinho(Math.floor(pos), -1)
            if (i < 0) i = vizinho(0, 1)
            if (i < 0) return
            let j = vizinho(i + 1, 1)
            if (j < 0) j = i
            let resto = j > i ? limitar((pos - i) / (j - i)) : 0
            // Parado, um quadro só: misturar dois deixa a imagem duplicada.
            if (parado && resto > 0.5) { i = j; resto = 0 }
            const mesmoPlano = !cortes.some(c => c > i && c <= j)
            const zoom = 1 + 0.07 * Math.sin(p * 22) ** 2
            const [x, y, w, h] = caixa(i, zoom)

            const palco = pagina.palcos.find(s => p > s.de - 0.02 && p < s.ate + 0.02)
            const f = palco ? suave((p - (palco.de - 0.02)) / 0.025) * (1 - suave((p - (palco.ate - 0.005)) / 0.025)) : 0
            const abertura = emCapitulo ? 0 : 1 - suave((p - 0.05) / 0.05)

            g.fillStyle = '#0b0908'
            g.fillRect(0, 0, W, H)
            if (abertura > 0.01) {
                // Desfoque barato: desenha pequeno e amplia (ctx.filter não existe no Safari antigo).
                const k = limitar(1 - abertura * 0.72, 0.045, 1)
                mini.width = Math.max(8, W * k)
                mini.height = Math.max(8, H * k)
                mg.drawImage(fotos[i]!, x * k, y * k, w * k, h * k)
                g.drawImage(mini, 0, 0, W, H)
            } else {
                g.drawImage(fotos[i]!, x, y, w, h)
                if (!parado && mesmoPlano && resto > 0) {
                    g.globalAlpha = resto
                    g.drawImage(fotos[j]!, ...caixa(j, zoom))
                    g.globalAlpha = 1
                }
            }

            if (palco && f > 0) {
                const cor = g.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.max(W, H) * 0.8)
                cor.addColorStop(0, palco.cores[0])
                cor.addColorStop(1, palco.cores[1])
                g.globalAlpha = f
                g.fillStyle = cor
                g.fillRect(0, 0, W, H)
                g.globalAlpha = 1
            }

            // Nome gigante, atrás da pessoa.
            const forca = Math.max(f, abertura)
            const recorte = recortes[i]
            if (forca > 0.01 && recorte) {
                const noPalco = palco && f > abertura
                const palavra = noPalco ? palco.palavra : pagina.palavra
                const andou = noPalco ? (p - palco.de) / (palco.ate - palco.de) : p / 0.1
                g.save()
                // Enquanto o nome do capítulo está na tela, o gigante espera: senão aparece duas vezes.
                g.globalAlpha = forca * (1 - naAbertura(p))
                g.font = `${emPe ? H * 0.27 : H * 0.46}px ${anton.style.fontFamily}, Impact, sans-serif`
                g.textBaseline = 'middle'
                const largura = g.measureText(palavra).width
                const tx = W * (emPe ? 0.35 : 0.2) - limitar(andou, -0.3, 1.3) * Math.max(largura - W * 0.3, W * 0.25)
                g.fillStyle = '#fff'
                g.fillText(palavra, tx, H * (emPe ? 0.3 : 0.36))
                g.strokeStyle = 'rgba(255,255,255,.65)'
                g.lineWidth = Math.max(1, H * 0.0016)
                g.strokeText(palavra, W - tx - largura, H * (emPe ? 0.55 : 0.74))
                g.restore()

                g.save()
                g.shadowColor = 'rgba(0,0,0,.45)'
                g.shadowBlur = W * 0.05 * forca
                g.drawImage(recorte, ...caixa(i, zoom * (1 + 0.05 * f)))
                g.restore()
            }

            const sombra = g.createLinearGradient(0, H * 0.6, 0, H)
            sombra.addColorStop(0, 'rgba(0,0,0,0)')
            sombra.addColorStop(1, 'rgba(0,0,0,.7)')
            g.fillStyle = sombra
            g.fillRect(0, H * 0.6, W, H * 0.4)
        }

        const textos = (p: number) => {
            pagina.legendas.forEach((l, n) => {
                const el = legendas.current[n]
                if (!el) return
                const v = suave((p - l.de) / 0.02) * (1 - suave((p - (l.ate - 0.02)) / 0.02))
                el.style.opacity = String(v)
                el.style.transform = `translateY(${(1 - v) * 40}px)`
            })
            if (nome.current) nome.current.style.opacity = String(naAbertura(p))
            if (dica.current) dica.current.style.opacity = p > de + 0.02 ? '0' : '.8'
            if (barra.current) barra.current.style.transform = `scaleX(${limitar((p - de) / (ate - de))})`
        }

        // Progresso no filme inteiro: o bloco cobre só o intervalo [de, ate] dele.
        const alvo = () => {
            const r = secao.current!.getBoundingClientRect()
            return de + (ate - de) * limitar(-r.top / (r.height - canvas.clientHeight))
        }
        const quadro = () => {
            pedido = 0
            const a = alvo()
            // A inércia é o que faz parecer vídeo; quem pede menos movimento vai direto ao ponto.
            atual += (a - atual) * (semMovimento ? 1 : 0.11)
            parado = semMovimento || Math.abs(a - atual) < 0.00025
            if (parado) atual = a
            pintar(atual)
            textos(atual)
            if (!parado) pedido = requestAnimationFrame(quadro)
        }
        const acordar = () => { if (!pedido) pedido = requestAnimationFrame(quadro) }
        const redimensionar = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
            canvas.width = Math.round(canvas.clientWidth * dpr)
            canvas.height = Math.round(canvas.clientHeight * dpr)
            acordar()
        }

        // O quadro do corte é do trecho que começa nele: senão um capítulo abre com a pessoa do anterior.
        const primeiro = Math.round(de * (total - 1))
        const ultimo = ate >= 1 ? total - 1 : Math.round(ate * (total - 1)) - 1
        const ordem = ordemDeCarga(ultimo - primeiro + 1, window.innerWidth >= 900 && !economia)
        const inicial = ordem.inicial.map(i => i + primeiro)
        const resto = ordem.resto.map(i => i + primeiro)
        let feitos = 0
        const baixarFila = async (fila: number[], aCada: () => void) => {
            await Promise.all(Array.from({ length: 6 }, async () => {
                while (vivo && fila.length) {
                    await carregarQuadro(fila.shift()!)
                    aCada()
                }
            }))
        }
        const iniciar = async () => {
            const quantos = inicial.length
            await baixarFila(inicial, () => { if (vivo) setCarregado(++feitos / quantos) })
            if (!vivo) return
            await document.fonts.ready
            setPronto(true)
            redimensionar()
            await baixarFila(resto, acordar)
        }
        // Só baixa quando o bloco está chegando na tela.
        const perto = new IntersectionObserver(entradas => {
            if (!entradas.some(e => e.isIntersecting)) return
            perto.disconnect()
            void iniciar()
        }, { rootMargin: '150% 0px' })
        perto.observe(secao.current!)

        window.addEventListener('scroll', acordar, { passive: true })
        window.addEventListener('resize', redimensionar)
        return () => {
            vivo = false
            perto.disconnect()
            cancelAnimationFrame(pedido)
            window.removeEventListener('scroll', acordar)
            window.removeEventListener('resize', redimensionar)
        }
    }, [pagina, de, ate, emCapitulo])

    return (
        // Em tela cheia a rolagem é mais longa: o vídeo é o conteúdo, não um intervalo no texto.
        <section ref={secao} data-bloco="movimento-filme" data-pronto={pronto} style={{ height: `${cheio ? Math.max(280, (ate - de) * 2000) : Math.max(220, (ate - de) * 1300)}vh` }}
            className={emQuadro ? 'page-wrap relative text-white' : 'relative bg-[#0b0908] text-white'}>
            <div className={emQuadro ? 'sticky top-[7svh] h-[86svh] overflow-hidden rounded-2xl bg-[#0b0908] shadow-xl' : 'sticky top-0 z-[60] h-svh overflow-hidden'}>
                <canvas ref={tela} role="img" aria-label={`Ensaio em vídeo de ${pagina.nome}, controlado pela rolagem`} className="absolute inset-0 h-full w-full" />
                {!capitulo && <div ref={barra} aria-hidden className="absolute left-0 top-0 h-[3px] w-full origin-left scale-x-0 bg-[#ffb27a]" />}
                {capitulo && (
                    <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent px-4 pb-10 pt-3">
                        <div aria-hidden className="flex gap-1">
                            {Array.from({ length: capitulo.total }, (_, k) => (
                                <span key={k} className="block h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
                                    {k < capitulo.numero - 1 && <span className="block h-full bg-white" />}
                                    {k === capitulo.numero - 1 && <span ref={barra} className="block h-full w-full origin-left scale-x-0 bg-white" />}
                                </span>
                            ))}
                        </div>
                        <div className="mt-2.5 flex items-center justify-between gap-3">
                            <p className="truncate text-[13px] font-bold [text-shadow:0_1px_8px_rgba(0,0,0,.6)]">{capitulo.numero} de {capitulo.total} · {capitulo.nome}</p>
                            <a href={`#cap-${capitulo.numero}-fim`} className="shrink-0 rounded-full bg-black/45 px-3.5 py-1.5 text-[12px] font-bold text-white backdrop-blur">Pular vídeo ↓</a>
                        </div>
                    </div>
                )}
                {capitulo && (
                    <div ref={nome} className="pointer-events-none absolute bottom-[9vh] left-[7vw] right-[7vw] [text-shadow:0_2px_24px_rgba(0,0,0,.75)]">
                        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#ffd9a8]">{capitulo.obra}</p>
                        <h2 className={`${anton.className} mt-2 text-[clamp(60px,18vw,128px)] uppercase leading-[0.95] text-white`}>
                            {capitulo.nome.split(' ').map((parte, k) => <span key={k} className="block whitespace-nowrap">{parte} </span>)}
                        </h2>
                        <p className="mt-3 font-serif text-[clamp(19px,4.6vw,28px)] italic leading-snug">{capitulo.chamada}</p>
                    </div>
                )}
                {pagina.legendas.map((l, n) => (l.de >= de - 0.001 && l.de < ate &&
                    <div key={l.titulo} ref={el => { legendas.current[n] = el }}
                        className="pointer-events-none absolute bottom-[9vh] left-[7vw] right-[7vw] max-w-[520px] opacity-0 [text-shadow:0_2px_24px_rgba(0,0,0,.75)]">
                        <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.3em] text-[#ffd9a8]">{l.olho}</p>
                        <h2 className="text-[clamp(30px,7vw,54px)] font-extrabold leading-[1.05] tracking-[-0.025em] text-white">{l.titulo}</h2>
                        {l.texto && <p className="mt-2.5 font-serif text-[clamp(17px,4vw,23px)] italic leading-[1.4]">{l.texto}</p>}
                    </div>
                ))}
                <p ref={dica} aria-hidden className="absolute bottom-[2.5vh] left-0 right-0 text-center text-[10px] tracking-[0.35em] opacity-80">ROLE ↓</p>
                {!pronto && (
                    <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3.5 bg-[#0b0908] text-[12px] tracking-[0.25em]">
                        <span>CARREGANDO</span>
                        <span aria-hidden className="block h-0.5 w-[180px] bg-white/15">
                            <span className="block h-full bg-[#ffb27a]" style={{ width: `${carregado * 100}%` }} />
                        </span>
                    </div>
                )}
            </div>
        </section>
    )
}
