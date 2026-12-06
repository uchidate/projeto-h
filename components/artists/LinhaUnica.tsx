'use client'

import { useState, useSyncExternalStore, type ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { TrailerModal } from '@/components/ui/TrailerModal'
import { enderecoDoPlayer, type MomentoDoAno, type PremioDoAno } from '@/lib/artists/emMusica'
import { chaveDoItem, destaqueDoAno, FAIXAS, type Faixa, type ItemDaLinha } from '@/lib/artists/linhaUnica'
import { alternarMarcaMusica, assinarMarcasMusica, marcasMusica, marcasMusicaNoServidor, type MarcaMusica } from '@/lib/musica/marcadas'
import { alternarMarca, assinarMarcas, marcas as marcasDeObra, marcasNoServidor, type Marca } from '@/lib/obras/marcadas'
import { intlLocale } from '@/lib/i18n/format'
import type { Locale } from '@/lib/i18n/config'
import { trackConteudoMarcado } from '@/lib/analytics'

interface Props {
    titulo: string
    nome: string
    anoDeNascimento: number
    itens: ItemDaLinha[]
    grupo: string
    /** Ano de estreia do grupo, para o marco que abre a história. */
    estreiaDoGrupo: number
    momentos: MomentoDoAno[]
    premios: PremioDoAno[]
    accent: string
    alternativas?: string
    clipes?: ReactNode
    rodape?: ReactNode
}

const COR: Record<Faixa, string> = { grupo: '#8b6dff', solo: '#e0257f', tela: '#12a594' }
const ERAS = ['#7a1743', '#2b1d52', '#0d3f3a', '#4a2410']
const ANOS_INICIAIS = 4
const POR_ANO = 6
const PILULA = 'flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[12.5px] font-bold'
const BOTAO = 'flex h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-lg border px-2 text-[11.5px] font-black'
const NOME_DO_TIPO = { ALBUM: 'album', EP: 'ep', SINGLE: 'single', COMPILATION: 'coletanea' } as const

export function LinhaUnica({ titulo, nome: nomeDoArtista, anoDeNascimento, itens, grupo, estreiaDoGrupo, momentos, premios, accent, alternativas, clipes, rodape }: Props) {
    const t = useTranslations('client.linha')
    const locale = useLocale() as Locale
    const musicasMarcadas = useSyncExternalStore(assinarMarcasMusica, marcasMusica, marcasMusicaNoServidor)
    const obrasMarcadas = useSyncExternalStore(assinarMarcas, marcasDeObra, marcasNoServidor)
    const [ocultas, setOcultas] = useState<(Faixa | 'premios')[]>([])
    const [antigas, setAntigas] = useState(false)
    const [tocando, setTocando] = useState('')
    const [abertos, setAbertos] = useState<number[]>([])
    const [tudo, setTudo] = useState(false)

    const faixas = (['grupo', 'solo', 'tela'] as Faixa[]).filter(f => itens.some(i => i.faixa === f) || (f === 'grupo' && estreiaDoGrupo > 0))
    const nome = (f: Faixa) => (f === 'grupo' ? grupo : t(`faixa.${f}`))
    const musicas = itens.filter(i => i.musica)
    const obras = itens.filter(i => i.obra)
    const ouvidas = musicas.filter(i => musicasMarcadas.ouvi.includes(i.musica!.id)).length
    const vistas = obras.filter(i => obrasMarcadas[i.obra!.slug] === 'vi').length

    const total = itens.length
    const feitas = ouvidas + vistas

    const anosComAlgo = [...itens.map(i => i.ano), ...premios.map(p => p.ano), ...(estreiaDoGrupo ? [estreiaDoGrupo] : [])]
    const primeiro = Math.min(...anosComAlgo)
    const ultimo = Math.max(...anosComAlgo)
    const faixaDeAnos = Array.from({ length: ultimo - primeiro + 1 }, (_, i) => primeiro + i)

    const filtrando = ocultas.length > 0
    const visiveis = itens.filter(i => !ocultas.includes(i.faixa))
    const comPremios = !ocultas.includes('premios')
    const comGrupo = !ocultas.includes('grupo')
    const anos = [...new Set([
        ...visiveis.map(i => i.ano),
        ...(comPremios ? premios.map(p => p.ano) : []),
        ...(comGrupo && estreiaDoGrupo ? [estreiaDoGrupo] : []),
        ...(filtrando ? [] : momentos.map(m => m.ano)),
    ])].sort((a, b) => (antigas ? a - b : b - a))

    const alternar = (f: Faixa | 'premios') => setOcultas(o => (o.includes(f) ? o.filter(x => x !== f) : [...o, f]))

    function irPara(ano: number) {
        setOcultas([])
        setTudo(true)
        requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`linha-${ano}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })))
    }

    function marcarMusica(id: string, marca: MarcaMusica) {
        const ligado = !musicasMarcadas[marca].includes(id)
        alternarMarcaMusica(id, marca)
        trackConteudoMarcado({ tipo: 'release', estado: marca === 'ouvi' ? 'listened' : 'favorite', acao: ligado ? 'adicionar' : 'remover', comConta: false })
    }

    function marcarObra(slug: string, marca: Marca) {
        const ligado = obrasMarcadas[slug] !== marca
        alternarMarca(slug, marca)
        trackConteudoMarcado({ tipo: 'production', estado: marca === 'vi' ? 'watched' : 'wishlist', acao: ligado ? 'adicionar' : 'remover', comConta: false })
    }

    const marcar = (rotulo: string, nomeDoItem: string, ligado: boolean, onClick: () => void) => (
        <button type="button" aria-pressed={ligado} aria-label={`${rotulo}: ${nomeDoItem}`} title={rotulo} onClick={onClick}
            className={`${BOTAO} ${ligado ? 'text-white' : 'border-border-strong text-muted'}`} style={ligado ? { background: accent, borderColor: accent } : undefined}>
            ✓<span className="hidden sm:inline">{rotulo}</span>
        </button>
    )
    const segundo = (simbolo: string, rotulo: string, nomeDoItem: string, ligado: boolean, onClick: () => void) => (
        <button type="button" aria-pressed={ligado} aria-label={`${rotulo}: ${nomeDoItem}`} title={rotulo} onClick={onClick}
            className={`${BOTAO} ${ligado ? '' : 'border-border text-muted'}`} style={ligado ? { borderColor: accent, color: accent } : undefined}>{simbolo}</button>
    )

    const cartao = (item: ItemDaLinha) => {
        const rotuloDaFaixa = <strong style={{ color: COR[item.faixa] }}>{nome(item.faixa)}</strong>
        const caixa = 'min-w-0 rounded-xl border-b-[3px] bg-surface p-2 shadow-lg shadow-black/10'
        if (item.musica) {
            const m = item.musica
            const player = enderecoDoPlayer(m.spotifyUrl)
            const aberto = tocando === m.id
            const capa = (
                <>
                    {m.coverUrl && <Image src={m.coverUrl} alt="" fill sizes="68px" className="object-cover" unoptimized />}
                    <span aria-hidden className="absolute inset-0 m-auto flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[9px] text-black">{aberto ? '■' : '▶'}</span>
                </>
            )
            return (
                <div className={caixa} style={{ borderBottomColor: COR[item.faixa] }}>
                    <div className="flex items-center gap-2.5">
                        {player ? (
                            <button type="button" onClick={() => setTocando(aberto ? '' : m.id)} aria-expanded={aberto} aria-label={t('ouvir', { titulo: m.title })} className="relative h-[52px] w-[52px] rounded-lg sm:h-[68px] sm:w-[68px] shrink-0 overflow-hidden bg-border">{capa}</button>
                        ) : (
                            <a href={m.spotifyUrl} target="_blank" rel="noopener noreferrer" aria-label={t('ouvir', { titulo: m.title })} className="relative h-[52px] w-[52px] rounded-lg sm:h-[68px] sm:w-[68px] shrink-0 overflow-hidden bg-border">{capa}</a>
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-[13.5px] font-bold leading-snug">{m.title}</p>
                            <p className="text-[12px] text-muted">{rotuloDaFaixa} · {t(`tipo.${NOME_DO_TIPO[m.type]}`)}</p>
                            {m.articleHref && <Link href={m.articleHref} className="text-[12px] font-bold underline underline-offset-2">{t('artigo')}</Link>}
                        </div>
                        {marcar(t('jaOuvi'), m.title, musicasMarcadas.ouvi.includes(m.id), () => marcarMusica(m.id, 'ouvi'))}
                        {segundo('♥', t('favorita'), m.title, musicasMarcadas.favorita.includes(m.id), () => marcarMusica(m.id, 'favorita'))}
                    </div>
                    {aberto && player && (
                        <iframe src={player} title={m.title} height={m.type === 'SINGLE' ? 152 : 352} loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" className="mt-2 w-full border-0" />
                    )}
                </div>
            )
        }
        const o = item.obra
        return (
            <div className={caixa} style={{ borderBottomColor: COR[item.faixa] }}>
                <div className="flex items-center gap-2.5">
                    <Link href={`/productions/${o.slug}`} tabIndex={-1} aria-hidden className="relative h-[72px] w-[52px] rounded-lg sm:h-[88px] sm:w-[62px] shrink-0 overflow-hidden bg-border">
                        {o.capa && <Image src={o.capa} alt="" fill sizes="68px" className="object-cover" />}
                    </Link>
                    <div className="min-w-0 flex-1">
                        <Link href={`/productions/${o.slug}`} className="line-clamp-2 text-[13.5px] font-bold leading-snug hover:underline">{o.titulo}</Link>
                        <p className="text-[12px] text-muted">
                            {rotuloDaFaixa} · {t(`tipo.${o.tipo}`)}
                            {o.nota > 0 && ` · ★ ${new Intl.NumberFormat(intlLocale(locale), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(o.nota)}`}
                        </p>
                        {o.trailer && <TrailerModal url={o.trailer} titulo={o.titulo} rotulo={t('trailer')} fechar={t('fecharTrailer')} className="inline-flex min-h-7 items-center text-[12px] font-bold underline underline-offset-2" />}
                    </div>
                    {marcar(t('jaVi'), o.titulo, obrasMarcadas[o.slug] === 'vi', () => marcarObra(o.slug, 'vi'))}
                    {segundo('＋', t('quero'), o.titulo, obrasMarcadas[o.slug] === 'quero', () => marcarObra(o.slug, 'quero'))}
                </div>
            </div>
        )
    }

    /** A faixa do ano: número, idade, capítulo, prêmios e o destaque, que não se repete nos cartões. */
    function era(ano: number, indice: number, idade: number, estreia: boolean, historia: MomentoDoAno[], trofeus: PremioDoAno[], destaque?: ItemDaLinha) {
        const cor = ERAS[indice % ERAS.length]
        const fundo = destaque?.obra ? destaque.obra.cena || destaque.obra.capa : destaque?.musica?.coverUrl
        return (
            <div className="relative overflow-hidden rounded-2xl pb-8 text-white" style={{ background: cor }}>
                {fundo && <Image src={fundo} alt="" fill sizes="(min-width: 1024px) 1100px, 100vw" unoptimized={!!destaque?.musica} className="object-cover object-[center_25%]" />}
                <span aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(100deg, ${cor}f2 35%, ${cor}99)` }} />
                <span aria-hidden className="absolute -top-3 right-3 font-[family-name:var(--font-playfair)] text-[92px] font-black leading-none text-white/10 sm:text-[150px]">{ano}</span>
                <div className="relative flex flex-col gap-4 p-4 sm:p-6 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0 md:max-w-[55%]">
                        <p className="font-mono text-[11px] font-black uppercase tracking-[0.14em]">{ano}{idade > 10 && idade < 90 ? ` · ${t('idade', { idade })}` : ''}{estreia ? ` · ${t('estreia')}` : ''}</p>
                        {estreia && <h3 className="mt-2 font-[family-name:var(--font-playfair)] text-[23px] font-bold leading-tight sm:text-[32px]">{t('comecoNo', { grupo })}</h3>}
                        {historia.map(m => (
                            <div key={m.titulo} className="mt-2">
                                <h3 className="font-[family-name:var(--font-playfair)] text-[21px] font-bold leading-tight sm:text-[30px]">{m.titulo}</h3>
                                {m.fala && (
                                    <blockquote className="mt-2 border-l-2 border-white/60 pl-3 text-[13px] leading-5 text-white/90">
                                        “{m.fala}”{m.quem && <footer className="text-[11px] text-white/70">{m.quem}</footer>}
                                    </blockquote>
                                )}
                                <a href="#carreira-completa" className="mt-1 inline-block text-[12px] font-bold underline underline-offset-2">{t('capitulo')}</a>
                            </div>
                        ))}
                        {trofeus.length > 0 && (
                            <ul className="mt-3 flex flex-wrap gap-2">
                                {trofeus.map((p, j) => (
                                    <li key={j} className="rounded-xl bg-linear-to-br from-[#ffe7a3] to-[#d9a21b] px-3 py-1.5 text-[12px] text-[#3a2a00]">🏆 <strong>{p.categoria}</strong>{p.obra ? ` · ${p.obra}` : ''}{p.evento && ` · ${p.evento}`}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                    {destaque && (
                        <div className="min-w-0 rounded-2xl border border-white/20 bg-black/40 p-2 md:w-[42%] md:max-w-[400px]">
                            <p className="px-1 pb-1.5 font-mono text-[10px] font-black uppercase tracking-[0.14em]">{t('destaque')}</p>
                            <div className="text-foreground">{cartao(destaque)}</div>
                        </div>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div data-bloco="ficha-linha-unica">
            <div className="flex flex-wrap items-end justify-between gap-4 border-t-2 pt-4" style={{ borderColor: accent }}>
                <div className="min-w-0">
                    <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-muted">{t('kicker', { de: String(primeiro), ate: String(ultimo) })}</p>
                    <h2 className="mt-1.5 font-[family-name:var(--font-playfair)] text-[24px] font-black leading-tight sm:text-[34px]">{titulo}</h2>
                    {alternativas && <p className="mt-1 text-[12px] text-muted">{alternativas}</p>}
                </div>
                <dl className="flex gap-5 text-center text-[11px] text-muted" role="status">
                    {musicas.length > 0 && <div><dd className="text-[20px] font-black text-foreground">{ouvidas}/{musicas.length}</dd><dt>{t('ouvidas')}</dt></div>}
                    {obras.length > 0 && <div><dd className="text-[20px] font-black text-foreground">{vistas}/{obras.length}</dd><dt>{t('vistas')}</dt></div>}
                    {premios.length > 0 && <div><dd className="text-[20px] font-black text-foreground">{premios.length}</dd><dt>{t('premios')}</dt></div>}
                </dl>
            </div>

            {total > 0 && (
                <div className="mt-4 sm:ml-auto sm:max-w-sm">
                    <p className="mb-1.5 flex justify-between gap-3 text-[12px] font-bold"><span>{t('voceE', { name: nomeDoArtista })}</span><span>{t('deTotal', { feitas, total })}</span></p>
                    <div aria-hidden className="h-2 overflow-hidden rounded-full bg-border">
                        <div className="h-full bg-linear-to-r from-[#8b6dff] via-[#e0257f] to-[#12a594]" style={{ width: `${(feitas / total) * 100}%` }} />
                    </div>
                </div>
            )}

            <div className="mt-5 flex gap-1.5 rounded-2xl bg-[#17131b] px-2 pb-1 pt-2 sm:gap-2 sm:px-4">
                <div aria-hidden className="w-[62px] shrink-0 sm:w-24">
                    {faixas.map(f => (
                        <p key={f} className="flex h-5 items-center truncate text-[9px] font-black uppercase tracking-wider sm:h-11 sm:text-[11px]" style={{ color: COR[f] }}>{nome(f)}</p>
                    ))}
                </div>
                <ol className="flex min-w-0 flex-1 gap-0.5 sm:gap-1">
                    {faixaDeAnos.map(ano => {
                        const doAno = itens.filter(i => i.ano === ano)
                        const premiado = premios.some(p => p.ano === ano)
                        return (
                            <li key={ano} className="min-w-0 flex-1">
                                <button type="button" disabled={!anosComAlgo.includes(ano)} onClick={() => irPara(ano)} aria-label={t('mapaAno', { ano: String(ano), count: doAno.length })} className="block w-full">
                                    {faixas.map(f => {
                                        const naFaixa = doAno.filter(i => i.faixa === f)
                                        const estreia = f === 'grupo' && ano === estreiaDoGrupo
                                        const cheio = naFaixa.length > 0 || estreia
                                        return (
                                            <span key={f} className="flex h-5 items-center justify-center gap-0.5 overflow-hidden border-b border-white/10 sm:h-11">
                                                <span className="h-4 w-full rounded-[3px] sm:hidden" style={{ background: cheio ? COR[f] : '#2d2735' }} />
                                                {estreia && <span className="hidden h-8 w-6 items-center justify-center rounded text-white sm:flex" style={{ background: COR[f] }}>★</span>}
                                                {naFaixa.slice(0, estreia ? 1 : 2).map(i => {
                                                    const src = i.musica ? i.musica.coverUrl : i.obra.capa
                                                    return (
                                                        <span key={chaveDoItem(i)} className="relative hidden h-8 w-6 shrink-0 overflow-hidden rounded border sm:block" style={{ borderColor: COR[f], background: COR[f] }}>
                                                            {src && <Image src={src} alt="" fill sizes="24px" unoptimized={!!i.musica} className="object-cover" />}
                                                        </span>
                                                    )
                                                })}
                                                {naFaixa.length > 2 && <span className="hidden text-[9px] text-white/60 xl:inline">+{naFaixa.length - 2}</span>}
                                            </span>
                                        )
                                    })}
                                </button>
                                <span aria-hidden className="block pt-1 text-center font-mono text-[9px] font-bold text-white/55 sm:text-[11px]">
                                    {premiado && <span className="hidden sm:inline">🏆</span>}
                                    <span className={ano === primeiro || ano === ultimo ? '' : faixaDeAnos.length > 12 ? 'hidden' : 'hidden sm:inline'}>{ano}</span>
                                </span>
                            </li>
                        )
                    })}
                </ol>
            </div>

            <div className="-mx-1 mt-6 flex items-center gap-2 overflow-x-auto px-1 pb-1">
                {[...faixas, ...(premios.length > 0 ? ['premios' as const] : [])].map(f => (
                    <button key={f} type="button" aria-pressed={!ocultas.includes(f)} onClick={() => alternar(f)}
                        className={`${PILULA} ${ocultas.includes(f) ? 'border-border text-muted line-through opacity-60' : 'border-border-strong'}`}>
                        {f === 'premios' ? '🏆' : <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: COR[f] }} />}
                        {f === 'premios' ? t('premios') : nome(f)}
                    </button>
                ))}
                <button type="button" onClick={() => setAntigas(a => !a)} className={`${PILULA} border-border text-muted sm:ml-auto`}>{t(antigas ? 'antigas' : 'recentes')} ↕</button>
            </div>

            {anos.length === 0 && <p className="py-8 text-center text-[14px] text-muted">{t('nenhum')}</p>}

            <ol className="mt-5">
                {anos.map((ano, indice) => {
                    const doAno = visiveis.filter(i => i.ano === ano).sort((a, b) => FAIXAS.indexOf(a.faixa) - FAIXAS.indexOf(b.faixa))
                    const destaque = destaqueDoAno(doAno)
                    const resto = doAno.filter(i => i !== destaque)
                    const historia = filtrando ? [] : momentos.filter(m => m.ano === ano)
                    const trofeus = comPremios ? premios.filter(p => p.ano === ano) : []
                    const escondido = !tudo && !filtrando && indice >= ANOS_INICIAIS
                    const aberto = abertos.includes(ano)
                    const estreia = comGrupo && ano === estreiaDoGrupo
                    const idade = anoDeNascimento ? ano - anoDeNascimento : 0
                    return (
                        <li key={ano} id={`linha-${ano}`} className={`mb-8 scroll-mt-28 ${escondido ? 'hidden' : ''}`}>
                            {era(ano, indice, idade, estreia, historia, trofeus, destaque)}
                            {/* Tudo fica no HTML: o que passa do limite do ano só é escondido, os links continuam. */}
                            {resto.length > 0 && (
                                <ul className="relative -mt-4 grid grid-cols-[minmax(0,1fr)] gap-2.5 px-1.5 sm:px-4 lg:grid-cols-2">
                                    {resto.map((i, n) => <li key={chaveDoItem(i)} className={`min-w-0 ${!aberto && n >= POR_ANO ? 'hidden' : ''} ${i.musica && tocando === i.musica.id ? 'lg:col-span-2' : ''}`}>{cartao(i)}</li>)}
                                </ul>
                            )}
                            {!aberto && resto.length > POR_ANO && (
                                <button type="button" onClick={() => setAbertos(a => [...a, ano])} className="mt-2 min-h-9 px-4 text-[12.5px] font-extrabold" style={{ color: accent }}>
                                    {t('maisNoAno', { count: resto.length - POR_ANO, ano: String(ano) })} ▾
                                </button>
                            )}
                        </li>
                    )
                })}
            </ol>

            {!tudo && !filtrando && anos.length > ANOS_INICIAIS && (
                <button type="button" onClick={() => setTudo(true)} className="min-h-11 w-full border text-[13px] font-extrabold" style={{ borderColor: accent }}>
                    {t('verMais', { de: String(anos[anos.length - 1]), ate: String(anos[ANOS_INICIAIS]) })}
                </button>
            )}

            {clipes && (
                <div id="musica" className="mt-10 scroll-mt-28">
                    <p className="mb-3 font-mono text-[11px] font-black uppercase tracking-[0.14em]">{t('clipes')}</p>
                    {/* Em caixa própria: solto ao lado do título, o React pede key no que vem de fora. */}
                    <div>{clipes}</div>
                </div>
            )}

            {rodape && <div className="mt-8">{rodape}</div>}
        </div>
    )
}
