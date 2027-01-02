'use client'

import { LinkExterno } from '@/components/ui/LinkExterno'
import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import Link from '@/components/i18n/LocalizedLink'
import { FAIXAS, FONTES, TRILHA, type Clima, type Faixa } from '@/lib/movimento/trilha'
import estilo from './Trilha.module.css'
import { CeuDaTrilha } from './CeuDaTrilha'

const capa = (youtube: string) => `https://i.ytimg.com/vi/${youtube}/hqdefault.jpg`
const embed = (youtube: string, extra = '') => `https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&playsinline=1&rel=0&enablejsapi=1${extra}`
const cor = (c: string) => ({ '--cor': c }) as CSSProperties
const juntar = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ')

function Player({ youtube, titulo, extra }: { youtube: string; titulo: string; extra?: string }) {
    return <iframe src={embed(youtube, extra)} title={titulo} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
}

interface Tocando { faixa: string; youtube: string; titulo: string }

/**
 * O especial das trilhas: cada música é um disco, o fundo vira o clima da faixa e só uma coisa
 * faz som por vez. O YouTube só carrega depois do toque (a cena da fala entra muda, ao aparecer).
 * Loja e anúncio chegam prontos do servidor, um conjunto por faixa.
 */
export function Trilha({ rodapes }: { rodapes: ReactNode[] }) {
    const [clima, setClima] = useState<Clima>('noite')
    const [musica, setMusica] = useState<Tocando | null>(null)
    const [pausada, setPausada] = useState(false)
    const [cena, setCena] = useState<{ faixa: string; youtube: string; titulo: string } | null>(null)
    const [visivel, setVisivel] = useState<string | null>(null)
    const [comSom, setComSom] = useState<string | null>(null)
    const [soFala, setSoFala] = useState<string | null>(null)
    const [revelados, setRevelados] = useState<string[]>([])
    const [ouvidas, setOuvidas] = useState<string[]>([])
    const [enviado, setEnviado] = useState(false)
    const raiz = useRef<HTMLDivElement>(null)
    const tv = useRef<HTMLDivElement>(null)
    const soando = Boolean(musica) && !pausada

    const mandar = (func: 'playVideo' | 'pauseVideo') =>
        tv.current?.querySelector('iframe')?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*')
    const pausar = () => { mandar('pauseVideo'); setPausada(true) }
    const continuar = () => { mandar('playVideo'); setPausada(false); setCena(null); setComSom(null) }

    const tocar = (f: Faixa, youtube: string, titulo: string) => {
        setCena(null); setComSom(null); setPausada(false)
        setMusica({ faixa: f.id, youtube, titulo })
        setOuvidas(o => (o.includes(titulo) ? o : [...o, titulo]))
        document.getElementById(f.id)?.scrollIntoView()
    }

    /** A fala na voz do ator: a cena oficial abre com som, só no pedaço em que ela é dita. */
    const ouvir = (id: string, soAFala: boolean) => {
        pausar(); setCena(null); setSoFala(soAFala ? id : null); setVisivel(id); setComSom(id)
        raiz.current?.querySelector(`[data-moldura="${id}"]`)?.scrollIntoView({ block: 'center' })
    }

    const compartilhar = async () => {
        const text = `Minha fita de dorama: ${ouvidas.join(', ') || 'ainda vazia'}`
        try {
            if (navigator.share) await navigator.share({ text, url: location.href })
            else { await navigator.clipboard.writeText(`${text} ${location.href}`); setEnviado(true) }
        } catch { /* a pessoa fechou a janela de compartilhar */ }
    }

    useEffect(() => {
        const el = raiz.current
        if (!el || typeof IntersectionObserver === 'undefined') return
        const meio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setClima((e.target as HTMLElement).dataset.clima as Clima) }), { rootMargin: '-50% 0px -50% 0px' })
        el.querySelectorAll('[data-clima]').forEach(s => meio.observe(s))
        const cenas = new IntersectionObserver(es => es.forEach(e => {
            const id = (e.target as HTMLElement).dataset.moldura!
            if (e.isIntersecting) setVisivel(id)
            else { setVisivel(v => (v === id ? null : v)); setComSom(v => (v === id ? null : v)) }
        }), { threshold: 0.7 })
        el.querySelectorAll('[data-moldura]').forEach(s => cenas.observe(s))
        const casais = [...el.querySelectorAll<HTMLElement>('[data-casal]')]
        const rolar = () => {
            for (const c of casais) {
                const b = c.getBoundingClientRect()
                if (b.bottom < 0 || b.top > innerHeight) continue
                c.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * 0.5 - b.top) / (b.height - innerHeight * 0.5))).toFixed(3))
            }
        }
        addEventListener('scroll', rolar, { passive: true }); rolar()
        return () => { meio.disconnect(); cenas.disconnect(); removeEventListener('scroll', rolar) }
    }, [])

    return (
        <div ref={raiz} className={juntar(estilo.pagina, soando && estilo.soando)}>
            <CeuDaTrilha clima={clima} soando={soando} />
            <div className={estilo.conteudo}>
                <section className={juntar(estilo.largura, estilo.tela)} data-clima="noite">
                    <p className={estilo.olho}>Especial · trilhas de dorama</p>
                    <h1 className={juntar(estilo.titulo, estilo.chamada)}>{TRILHA.chamada}</h1>
                    <p>Você não lembra em que episódio foi. Mas bastam três segundos da música e a cena volta inteira.</p>
                    <div className={estilo.estante}>
                        {FAIXAS.map(f => (
                            <a key={f.id} href={`#${f.id}`} aria-label={f.titulo}>
                                <span><Image src={capa(f.youtube)} alt="" fill sizes="48px" className="object-cover" /></span>
                            </a>
                        ))}
                    </div>
                    <p className={estilo.dica}>Escolha um disco, ou role para ouvir na ordem. Use fone.</p>
                </section>

                {FAIXAS.map((f, n) => {
                    const aberta = musica?.faixa === f.id
                    const escondida = Boolean(f.fala.spoiler) && !revelados.includes(f.id)
                    const revelar = () => setRevelados(r => [...r, f.id])
                    return (
                        <article key={f.id} style={cor(f.cor)} className={juntar(aberta && estilo.aberta, aberta && soando && estilo.tocando)}>
                            <section id={f.id} className={juntar(estilo.largura, estilo.tela)} data-clima={f.clima}>
                                <p className={estilo.olho}>Faixa {n + 1} · {f.dorama} · {f.ano}</p>
                                <h2 className={estilo.titulo}>{f.titulo}</h2>
                                {f.coreano && <p className={estilo.coreano} lang="ko">{f.coreano}</p>}
                                <p className={estilo.sentido}>{f.sentido}</p>
                                <button type="button" className={estilo.vitrola} aria-label={`Tocar ${f.titulo}`}
                                    onClick={() => (aberta ? (soando ? pausar() : continuar()) : tocar(f, f.youtube, f.titulo))}>
                                    <span className={estilo.disco}>
                                        <span className={estilo.selo}><Image src={capa(f.youtube)} alt="" fill sizes="130px" className="object-cover" /></span>
                                    </span>
                                    <span className={estilo.braco} />
                                </button>
                                {aberta
                                    ? <div ref={tv} className={estilo.tv}><Player youtube={musica.youtube} titulo={musica.titulo} /></div>
                                    : <p className={estilo.dica}>▶ Toque no disco · {f.voz}</p>}
                            </section>

                            <section className={estilo.casal} data-clima={f.clima} data-casal>
                                <div className={estilo.viva}>
                                    <div className={estilo.paisagem} style={{ backgroundImage: `url(${TRILHA.imagens}/${f.id}-fundo.webp)` }} />
                                    <div className={estilo.gigante} aria-hidden="true">{f.palavra}</div>
                                    <div className={estilo.dupla}>
                                        <Image src={`${TRILHA.imagens}/${f.id}.webp`} alt={`${f.casal}, de ${f.dorama}`} width={1000} height={720} unoptimized />
                                    </div>
                                    <div className={estilo.nomes}><b>{f.casal}</b><span>{f.dorama} · imagem de divulgação {f.emissora}</span></div>
                                </div>
                            </section>

                            <section className={estilo.momento} data-clima={f.clima}>
                                <p className={`${estilo.olho} mb-3 text-center`}>{f.fala.exata ? 'A cena desta fala' : `Uma cena de ${f.dorama}`}</p>
                                <div className={juntar(estilo.moldura, escondida && estilo.coberta)} data-moldura={f.id}>
                                    {visivel === f.id && !escondida
                                        ? <Player key={comSom !== f.id ? 'mudo' : soFala === f.id ? 'fala' : 'som'} youtube={f.fala.video} titulo={`Cena de ${f.dorama}`}
                                            extra={comSom !== f.id ? '&mute=1' : soFala === f.id && f.fala.trecho ? `&start=${f.fala.trecho[0]}&end=${f.fala.trecho[1]}` : ''} />
                                        : <Image src={capa(f.fala.video)} alt="" fill sizes="(min-width: 760px) 760px, 100vw" className="object-cover" />}
                                </div>
                                <button type="button" className={`${estilo.botao} ${estilo.botaoFraco} mx-auto mt-3`}
                                    onClick={() => { if (escondida) revelar(); ouvir(f.id, false) }}>
                                    🔇 Tocar com o som da cena
                                </button>
                                <div className={estilo.fala}>
                                    <p className={estilo.olho}>A fala que ficou{f.fala.spoiler ? ' · spoiler do final' : ''}</p>
                                    <div className={juntar(escondida && estilo.coberto)} aria-hidden={escondida}>
                                        <p className={estilo.original} lang="ko">{f.fala.coreano}</p>
                                        <p className={estilo.som}>{f.fala.som}</p>
                                        <p className={estilo.traducao}>{f.fala.traducao}</p>
                                        <p className={estilo.quem}>{f.fala.quem}</p>
                                    </div>
                                    {escondida && (
                                        <div className={estilo.botoes}><button type="button" className={estilo.botao} onClick={revelar}>Já vi o final, pode mostrar</button></div>
                                    )}
                                    {!escondida && f.fala.trecho && (
                                        <div className={estilo.botoes}><button type="button" className={estilo.botao} onClick={() => ouvir(f.id, true)}>🎧 Ouvir na voz do ator</button></div>
                                    )}
                                </div>
                            </section>

                            <section className={estilo.largura} data-clima={f.clima}>
                                <div className={estilo.cartao}>
                                    <p className={estilo.olho}>{f.contexto.olho}</p>
                                    <h3>{f.contexto.titulo}</h3>
                                    <p>{f.contexto.texto}</p>
                                    <Link className={estilo.link} href={`/productions/${f.slug}`}>Ver {f.dorama} →</Link>
                                </div>
                                <div className={`${estilo.cartao} ${estilo.filme}`}>
                                    <p className={estilo.olho}>Reveja a cena</p>
                                    <h3>Trechos de {f.dorama}</h3>
                                    {cena?.faixa === f.id && <div className={estilo.telao}><Player youtube={cena.youtube} titulo={cena.titulo} /></div>}
                                    <div className={estilo.rolo}>
                                        {f.cenas.map(c => (
                                            <button key={c.youtube} type="button" onClick={() => { pausar(); setComSom(null); setCena({ faixa: f.id, youtube: c.youtube, titulo: c.titulo }) }}>
                                                <span className={estilo.quadro}><Image src={capa(c.youtube)} alt="" fill sizes="320px" className="object-cover" /></span>
                                                {c.titulo}<small>{c.nota}</small>
                                            </button>
                                        ))}
                                    </div>
                                    <p className={`${estilo.aviso} px-[22px]`}>Canais oficiais das emissoras, em coreano. Podem revelar momentos da história.</p>
                                </div>
                                <div className={estilo.cartao}>
                                    <div className={estilo.numero}>{f.numero.valor}</div>
                                    <p>{f.numero.texto}</p>
                                </div>
                                <div className={estilo.cartao}>
                                    <p className={estilo.olho}>Quem fez</p>
                                    <dl className={estilo.fichinha}>
                                        {f.ficha.map(([chave, valor]) => <div key={chave} className="contents"><dt>{chave}</dt><dd>{valor}</dd></div>)}
                                    </dl>
                                </div>
                                {f.ladoB.length > 0 && (
                                    <div className={`${estilo.cartao} ${estilo.ladoB}`}>
                                        <p className={estilo.olho}>Lado B</p>
                                        {f.ladoB.map(b => (
                                            <button key={b.youtube} type="button" onClick={() => tocar(f, b.youtube, b.titulo)}>
                                                <Image src={capa(b.youtube)} alt="" width={54} height={54} />
                                                <span>{b.titulo}<small>{b.nota}</small></span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </section>
                            <div className={`${estilo.fora} text-foreground [&_aside]:bg-background`}>{rodapes[n]}</div>
                        </article>
                    )
                })}

                <section className={`${estilo.largura} ${estilo.tela}`} data-clima="natal" style={cor('#ffd08a')}>
                    <div className={estilo.cartao}>
                        <p className={estilo.olho}>Quem escolhe quando você chora</p>
                        <h3>Nam Hye-seung</h3>
                        <p>Três das séries desta página têm a trilha comandada pela mesma mulher: <i>Goblin</i>, <i>Nosso Eterno Verão</i> e <i>Rainha das Lágrimas</i>. Ela também trabalhou em <i>Pousando no Amor</i>.</p>
                        <p className="mt-2.5">Ela começou na TV em 1989, escrevendo música para a emissora educativa EBS.</p>
                    </div>
                </section>

                <section className={`${estilo.largura} ${estilo.tela}`} data-clima="petalas">
                    <p className={estilo.olho}>Sua fita</p>
                    <h2 className={estilo.titulo}>O que você ouviu hoje</h2>
                    <p>{ouvidas.length === 0 ? 'Dê o play em uma música e ela aparece aqui.' : ouvidas.length === 1 ? 'Uma música na fita. Cabem mais.' : `${ouvidas.length} músicas na fita.`}</p>
                    <div className={estilo.fita}>
                        <div className={estilo.rotulo}>
                            <b>Lado A</b>
                            <ol>{Array.from({ length: Math.max(5, ouvidas.length) }, (_, i) => <li key={i}>{ouvidas[i]}</li>)}</ol>
                        </div>
                        <div className={estilo.carreteis}><i /><i /></div>
                    </div>
                    <button type="button" className={estilo.botao} style={cor('#ffb3c7')} onClick={compartilhar}>{enviado ? 'Copiado!' : 'Mandar minha fita para alguém'}</button>
                </section>

                <div className={estilo.fontes}>
                    Fontes
                    {FONTES.map(f => <LinkExterno tipo="nofollow" key={f.url} href={f.url}>{f.texto}</LinkExterno>)}
                </div>
            </div>

            {musica && (
                <div className={estilo.barra}>
                    <div className={estilo.eq}><i /><i /><i /><i /></div>
                    <a href={`#${musica.faixa}`}>{musica.titulo}</a>
                    <button type="button" aria-label={soando ? 'Pausar' : 'Continuar'} onClick={soando ? pausar : continuar}>{soando ? '❚❚' : '▶'}</button>
                </div>
            )}
        </div>
    )
}
