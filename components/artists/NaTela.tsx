'use client'

import { useState, useSyncExternalStore } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { TrailerModal } from '@/components/ui/TrailerModal'
import { NOTA_DE_DESTAQUE, type ObraNaTela } from '@/lib/artists/naTela'
import { alternarMarca, assinarMarcas, marcas as lerMarcas, marcasNoServidor, type Marca, type Marcas } from '@/lib/obras/marcadas'
import { trackConteudoMarcado } from '@/lib/analytics'

interface Props {
    titulo: string
    kicker: string
    alternativas?: string
    obras: ObraNaTela[]
    accent: string
}

type Filtro = 'tudo' | 'naoVi' | 'quero' | 'series' | 'filmes'

/** Obras mostradas antes do "ver mais"; as outras já estão no HTML, só escondidas. */
const INICIAIS = 5
const BOTAO = 'inline-flex min-h-10 items-center justify-center gap-1 whitespace-nowrap border px-3 text-[12px] font-extrabold transition-colors'
const PILULA = 'min-h-9 whitespace-nowrap rounded-full border px-3.5 text-[12.5px] font-bold transition-colors'

/**
 * "Na tela" (2026-12-05): linha do tempo e filmografia numa seção só — antes eram uma faixa que rolava de
 * lado e uma tabela, com as mesmas obras. O mapa mostra a carreira inteira de uma vez; embaixo, as obras por
 * ano ou em capas, com "Já vi" e "Quero ver" guardados no aparelho.
 */
export function NaTela({ titulo, kicker, alternativas, obras, accent }: Props) {
    const locale = useLocale()
    const t = useTranslations('client.naTela')
    const tc = useTranslations('client.filmography.type')
    const marcas = useSyncExternalStore(assinarMarcas, lerMarcas, marcasNoServidor)
    const [visao, setVisao] = useState<'linha' | 'capas'>('linha')
    const [filtro, setFiltro] = useState<Filtro>('tudo')
    const [plataforma, setPlataforma] = useState('')
    const [antigasPrimeiro, setAntigasPrimeiro] = useState(false)
    const [tudo, setTudo] = useState(false)

    const vistas = obras.filter(o => marcas[o.slug] === 'vi').length
    const queridas = obras.filter(o => marcas[o.slug] === 'quero').length
    const plataformas = [...new Set(obras.flatMap(o => o.plataformas))].sort()
    const temSeries = obras.some(o => o.tipo === 'drama')
    const temFilmes = obras.some(o => o.tipo === 'movie')

    const passa = (o: ObraNaTela) =>
        (filtro === 'tudo'
            || (filtro === 'naoVi' && marcas[o.slug] !== 'vi')
            || (filtro === 'quero' && marcas[o.slug] === 'quero')
            || (filtro === 'series' && o.tipo === 'drama')
            || (filtro === 'filmes' && o.tipo === 'movie'))
        && (!plataforma || o.plataformas.includes(plataforma))

    const filtradas = obras.filter(passa)
    const ordenadas = antigasPrimeiro ? [...filtradas].reverse() : filtradas
    const filtrando = filtro !== 'tudo' || !!plataforma
    const limite = tudo || filtrando ? ordenadas.length : INICIAIS

    const anos = obras.map(o => o.ano).filter(Boolean)
    const primeiro = Math.min(...anos)
    const ultimo = Math.max(...anos)
    const faixa = Array.from({ length: ultimo - primeiro + 1 }, (_, i) => primeiro + i)

    // As três mais bem avaliadas com capa: a porta de entrada de quem não conhece a carreira.
    const comecar = obras.length > INICIAIS ? obras.filter(o => o.capa && o.nota > 0).sort((a, b) => b.nota - a.nota).slice(0, 3) : []

    function marcar(slug: string, marca: Marca) {
        const ligado = marcas[slug] !== marca
        alternarMarca(slug, marca)
        trackConteudoMarcado({ tipo: 'production', estado: marca === 'vi' ? 'watched' : 'wishlist', acao: ligado ? 'adicionar' : 'remover', comConta: false })
    }

    function irPara(ano: number) {
        setVisao('linha')
        setFiltro('tudo')
        setPlataforma('')
        setTudo(true)
        // Espera a lista inteira aparecer antes de rolar até o ano.
        requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`na-tela-${ano}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })))
    }

    const dados = (o: ObraNaTela) => [tc(o.tipo), o.tipo === 'drama' && o.episodios > 1 && t('episodios', { count: o.episodios }), o.emissora].filter(Boolean).join(' · ')
    const botoes = (o: ObraNaTela, claro = false) => (
        <Marcadores obra={o} marcas={marcas} marcar={marcar} claro={claro} accent={accent} vi={t('jaVi')} quero={t('queroVer')} />
    )
    const onde = (o: ObraNaTela) => o.plataformas.length > 0 && (
        <p className="flex flex-wrap gap-1.5">{o.plataformas.slice(0, 2).map(p => <span key={p} className="border border-current px-2 py-0.5 text-[11px] font-extrabold opacity-75">{p}</span>)}</p>
    )
    const trailer = (o: ObraNaTela) => o.trailer && (
        <TrailerModal url={o.trailer} titulo={o.titulo} rotulo={t('trailer')} fechar={t('fecharTrailer')} className="inline-flex min-h-10 items-center text-[12px] font-extrabold underline underline-offset-4" />
    )
    const nota = (o: ObraNaTela) => (o.nota > 0 ? `★ ${o.nota.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}` : '')

    const cartaoGrande = (o: ObraNaTela) => (
        <article className="relative col-span-full flex items-center gap-3 overflow-hidden bg-[#0e0a10] p-3 text-white sm:gap-5 sm:p-4">
            <Image src={o.cena} alt="" fill sizes="(min-width: 1024px) 900px, 100vw" className="object-cover object-[center_25%] opacity-60" />
            <span aria-hidden className="absolute inset-0 bg-linear-to-r from-[#0e0a10] via-[#0e0a10]/80 to-transparent" />
            {o.capa && <Image src={o.capa} alt="" width={112} height={168} sizes="112px" className="relative h-[126px] w-[84px] shrink-0 object-cover shadow-xl sm:h-[168px] sm:w-[112px]" />}
            <div className="relative min-w-0 space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#ffc83d]">{nota(o)} · {t('destaque')}</p>
                <h3 className="font-[family-name:var(--font-playfair)] text-[19px] font-black leading-tight sm:text-[28px]"><Link href={`/productions/${o.slug}`} className="hover:underline">{o.titulo}</Link></h3>
                <p className="text-[12px] font-semibold text-white/85">{dados(o)}</p>
                {onde(o)}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">{botoes(o, true)}{trailer(o)}</div>
            </div>
        </article>
    )

    const cartao = (o: ObraNaTela, sozinho: boolean) => (
        <article className={`flex min-w-0 gap-3 border border-border bg-surface p-2.5 ${sozinho ? 'col-span-full' : ''}`}>
            <Link href={`/productions/${o.slug}`} tabIndex={-1} aria-hidden className="relative h-[126px] w-[84px] shrink-0 overflow-hidden bg-border">
                {o.capa && <Image src={o.capa} alt="" fill sizes="84px" className="object-cover" />}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h3 className="font-[family-name:var(--font-playfair)] text-[16px] font-bold leading-tight"><Link href={`/productions/${o.slug}`} className="hover:underline">{o.titulo}</Link></h3>
                <p className="text-[12px] text-muted">{[nota(o), dados(o)].filter(Boolean).join(' · ')}</p>
                {onde(o)}
                <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1">{botoes(o)}{trailer(o)}</div>
            </div>
            {sozinho && o.cena && (
                <span className="relative hidden w-[38%] shrink-0 overflow-hidden md:block">
                    <Image src={o.cena} alt="" fill sizes="360px" className="object-cover" />
                </span>
            )}
        </article>
    )

    const porAno = new Map<number, { o: ObraNaTela; i: number }[]>()
    ordenadas.forEach((o, i) => porAno.set(o.ano, [...(porAno.get(o.ano) ?? []), { o, i }]))

    return (
        <section id="filmografia" aria-labelledby="na-tela-titulo" data-bloco="ficha-na-tela" className="scroll-mt-28">
            <div className="flex items-end justify-between gap-4 border-t-2 pt-4" style={{ borderColor: accent }}>
                <div className="min-w-0">
                    <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-muted">{kicker} · {primeiro}–{ultimo}</p>
                    <h2 id="na-tela-titulo" className="mt-1.5 font-[family-name:var(--font-playfair)] text-[24px] font-black leading-tight sm:text-[34px]">{titulo}</h2>
                </div>
                <div className="flex shrink-0 items-center gap-3" role="status">
                    <span aria-hidden className="flex h-14 w-14 items-center justify-center rounded-full" style={{ background: `conic-gradient(${accent} 0 ${(vistas / obras.length) * 100}%, var(--color-border) 0)` }}>
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-bg)] text-[12px] font-black">{vistas}/{obras.length}</span>
                    </span>
                    <p className="sr-only text-[12px] text-muted sm:not-sr-only">
                        <strong className="block text-[14px] text-foreground">{t('placar', { count: vistas })}</strong>
                        {t('naLista', { count: queridas })}
                    </p>
                </div>
            </div>
            {alternativas && <p className="mt-3 max-w-[62ch] text-[13px] leading-6 text-muted">{alternativas}</p>}

            {comecar.length === 3 && (
                <div className="mt-5">
                    <p className="font-mono text-[11px] font-black uppercase tracking-[0.14em]">{t('comece')}</p>
                    <ul className="mt-2 grid grid-cols-3 gap-2 sm:gap-3">
                        {comecar.map(o => (
                            <li key={o.slug} className="min-w-0">
                                <Link href={`/productions/${o.slug}`} className="flex h-full flex-col gap-1.5 border border-border bg-surface p-2 hover:border-accent/60 sm:flex-row sm:items-center sm:gap-3">
                                    <Image src={o.capa} alt="" width={64} height={96} sizes="(min-width: 640px) 64px, 30vw" className="aspect-[2/3] w-full object-cover sm:h-24 sm:w-16" />
                                    <span className="min-w-0">
                                        <span className="line-clamp-2 text-[13px] font-extrabold leading-snug">{o.titulo}</span>
                                        <span className="block text-[12px] text-muted">{nota(o)} · {o.ano}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Mapa: um ano por coluna, a carreira inteira sem rolar de lado. */}
            <div className="mt-5 bg-[#17131b] px-2 pb-1 pt-3 sm:px-4">
                <ol className="flex items-end gap-0.5 sm:gap-1.5">
                    {faixa.map(ano => {
                        const doAno = obras.filter(o => o.ano === ano)
                        return (
                            <li key={ano} className="min-w-0 flex-1">
                                <button type="button" disabled={!doAno.length} onClick={() => irPara(ano)} aria-label={t('mapaAno', { ano, count: doAno.length })}
                                    className="flex h-[56px] w-full flex-col-reverse items-center gap-0.5 border-b-2 border-white/15 pb-1 sm:h-[150px] sm:gap-1">
                                    {doAno.slice(0, 3).map(o => {
                                        const visto = marcas[o.slug] === 'vi'
                                        return (
                                            <span key={o.slug} className="relative block h-3.5 w-full max-w-[46px] overflow-hidden rounded-[3px] sm:h-[44px] sm:rounded-md"
                                                style={{ background: visto ? accent : o.nota >= NOTA_DE_DESTAQUE ? '#ffb800' : '#6d6475' }}>
                                                {o.capa && <Image src={o.capa} alt="" fill sizes="46px" className={`hidden object-cover sm:block ${visto ? 'opacity-35' : ''}`} />}
                                                {visto && <span aria-hidden className="absolute inset-0 hidden items-center justify-center font-black text-white sm:flex">✓</span>}
                                            </span>
                                        )
                                    })}
                                    {doAno.length > 3 && <span className="text-[10px] font-bold text-white/70">+{doAno.length - 3}</span>}
                                </button>
                                <span aria-hidden className="hidden pt-1 text-center font-mono text-[11px] font-bold text-white/55 sm:block">{faixa.length <= 20 || ano % 2 === 0 ? ano : ''}</span>
                            </li>
                        )
                    })}
                </ol>
                <p aria-hidden className="flex justify-between py-1.5 font-mono text-[11px] font-bold text-white/55 sm:py-0.5 sm:[&>*]:hidden"><span>{primeiro}</span><span>{ultimo}</span></p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
                <div className="mr-1 flex rounded-full bg-surface p-1" role="group" aria-label={t('visao')}>
                    {(['linha', 'capas'] as const).map(v => (
                        <button key={v} type="button" aria-pressed={visao === v} onClick={() => setVisao(v)}
                            className={`min-h-9 rounded-full px-3.5 text-[12.5px] font-extrabold ${visao === v ? 'bg-[var(--color-bg)] shadow-sm' : 'text-muted'}`}>{t(v)}</button>
                    ))}
                </div>
                {(['tudo', 'naoVi', 'quero', temSeries && temFilmes && 'series', temSeries && temFilmes && 'filmes'].filter(Boolean) as Filtro[]).map(f => (
                    <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)}
                        className={`${PILULA} ${filtro === f ? 'border-foreground bg-foreground text-[var(--color-bg)]' : 'border-border text-muted'}`}>{t(`filtro.${f}`)}</button>
                ))}
                {plataformas.length > 0 && (
                    <select value={plataforma} onChange={e => setPlataforma(e.target.value)} aria-label={t('onde')} className={`${PILULA} border-border bg-transparent`}>
                        <option value="">{t('onde')}</option>
                        {plataformas.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                )}
                <button type="button" onClick={() => setAntigasPrimeiro(v => !v)} className={`${PILULA} border-border text-muted sm:ml-auto`}>
                    {antigasPrimeiro ? t('antigas') : t('recentes')} ↕
                </button>
            </div>

            {ordenadas.length === 0 && <p className="py-8 text-center text-[14px] text-muted">{t('nenhuma')}</p>}

            {visao === 'linha' ? (
                <ol className="mt-5">
                    {[...porAno.entries()].map(([ano, itens]) => (
                        <li key={ano} id={`na-tela-${ano}`} className={`scroll-mt-28 border-l-2 border-border pl-4 sm:grid-cols-[96px_minmax(0,1fr)] sm:border-l-0 sm:pl-0 ${itens[0].i >= limite ? 'hidden' : 'sm:grid'}`}>
                            <p className="relative pb-2 sm:border-r-2 sm:border-border sm:pb-0 sm:pt-1">
                                <span aria-hidden className="absolute -left-[22px] top-2 h-2.5 w-2.5 rounded-full sm:-right-[6px] sm:left-auto sm:top-3" style={{ background: accent }} />
                                <span className="font-[family-name:var(--font-playfair)] text-[23px] font-black sm:text-[30px]" style={{ color: accent }}>{ano || '—'}</span>
                            </p>
                            <ul className="grid min-w-0 gap-3 pb-6 sm:pl-6 lg:grid-cols-2">
                                {itens.map(({ o, i }) => (
                                    <li key={o.slug} className={`contents ${i >= limite ? '[&>*]:hidden' : ''}`}>
                                        {o.nota >= NOTA_DE_DESTAQUE && o.cena ? cartaoGrande(o) : cartao(o, itens.length === 1)}
                                    </li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ol>
            ) : (
                <ul className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
                    {ordenadas.map((o, i) => (
                        <li key={o.slug} className={`min-w-0 ${i >= limite ? 'hidden' : ''}`}>
                            <Link href={`/productions/${o.slug}`} className="block">
                                <span className="relative block aspect-[2/3] overflow-hidden bg-surface">
                                    {o.capa && <Image src={o.capa} alt="" fill sizes="(min-width: 1024px) 200px, 33vw" className="object-cover" />}
                                    {o.nota > 0 && <span className="absolute left-1.5 top-1.5 bg-black/80 px-1.5 py-0.5 text-[12px] font-extrabold text-white">{nota(o)}</span>}
                                </span>
                                <span className="mt-1.5 line-clamp-2 min-h-[2.6em] text-[12px] font-extrabold leading-snug">{o.titulo}</span>
                                <span className="block text-[12px] text-muted">{o.ano || ''}</span>
                            </Link>
                            <div className="mt-1.5 grid gap-1.5">{botoes(o)}</div>
                        </li>
                    ))}
                </ul>
            )}

            {ordenadas.length > limite && (
                <button type="button" onClick={() => setTudo(true)} className="mt-1 min-h-11 w-full border text-[13px] font-extrabold" style={{ borderColor: accent }}>
                    {t('verMais', { count: ordenadas.length - limite })}
                </button>
            )}
        </section>
    )
}

function Marcadores({ obra, marcas, marcar, claro, accent, vi, quero }: {
    obra: ObraNaTela
    marcas: Marcas
    marcar: (slug: string, marca: Marca) => void
    claro: boolean
    accent: string
    vi: string
    quero: string
}) {
    return (
        <div className="contents">
            {([['vi', `✓ ${vi}`], ['quero', `＋ ${quero}`]] as const).map(([marca, texto]) => {
                const ligado = marcas[obra.slug] === marca
                return (
                    <button key={marca} type="button" aria-pressed={ligado} aria-label={`${texto.slice(2)}: ${obra.titulo}`} onClick={() => marcar(obra.slug, marca)}
                        className={`${BOTAO} ${ligado ? 'text-[#0d0b0f]' : claro ? 'border-white/50 text-white' : 'border-border-strong'}`}
                        style={ligado ? { background: accent, borderColor: accent } : undefined}>
                        {texto}
                    </button>
                )
            })}
        </div>
    )
}
