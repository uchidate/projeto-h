'use client'

import { useState, useSyncExternalStore, type ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { enderecoDoPlayer, type Lancamento, type MomentoDoAno, type PremioDoAno } from '@/lib/artists/emMusica'
import { alternarMarcaMusica, assinarMarcasMusica, marcasMusica, marcasMusicaNoServidor, type MarcaMusica } from '@/lib/musica/marcadas'
import { trackConteudoMarcado } from '@/lib/analytics'

interface Props {
    titulo: string
    lancamentos: Lancamento[]
    momentos: MomentoDoAno[]
    premios: PremioDoAno[]
    accent: string
    /** Clipes e player do artista, que a ficha já sabe desenhar. */
    clipes?: ReactNode
    /** O player geral do artista fecha a seção, para não empurrar a linha do tempo. */
    rodape?: ReactNode
}

type Filtro = 'tudo' | 'naoOuvi' | 'favoritas' | 'albuns'

const ANOS_INICIAIS = 4
const PILULA = 'min-h-9 whitespace-nowrap rounded-full border px-3.5 text-[12.5px] font-bold transition-colors'
const REDONDO = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border font-black'
const NOME_DO_TIPO = { ALBUM: 'album', EP: 'ep', SINGLE: 'single', COMPILATION: 'coletanea' } as const

/**
 * "Em música" (2026-12-05): a versão de cantor da seção "na tela". Lançamentos solo por ano, com o momento
 * da carreira e os prêmios daquele ano; player do Spotify no lugar, sem sair da ficha.
 */
export function EmMusica({ titulo, lancamentos, momentos, premios, accent, clipes, rodape }: Props) {
    const t = useTranslations('client.emMusica')
    const marcas = useSyncExternalStore(assinarMarcasMusica, marcasMusica, marcasMusicaNoServidor)
    const [visao, setVisao] = useState<'linha' | 'lista'>('linha')
    const [filtro, setFiltro] = useState<Filtro>('tudo')
    const [tocando, setTocando] = useState('')
    const [tudo, setTudo] = useState(false)

    const ouvidos = lancamentos.filter(l => marcas.ouvi.includes(l.id)).length
    const favoritas = lancamentos.filter(l => marcas.favorita.includes(l.id)).length
    const temAlbum = lancamentos.some(l => l.type !== 'SINGLE')

    const filtrados = lancamentos.filter(l =>
        filtro === 'tudo'
        || (filtro === 'naoOuvi' && !marcas.ouvi.includes(l.id))
        || (filtro === 'favoritas' && marcas.favorita.includes(l.id))
        || (filtro === 'albuns' && l.type !== 'SINGLE'))
    const filtrando = filtro !== 'tudo'

    const anosDeMusica = lancamentos.map(l => l.releaseYear ?? 0).filter(Boolean)
    const primeiro = Math.min(...anosDeMusica)
    const ultimo = Math.max(...anosDeMusica)
    const faixaDeAnos = Array.from({ length: ultimo - primeiro + 1 }, (_, i) => primeiro + i)

    // Com filtro, só os anos com lançamento que passa; sem filtro, também os anos que só têm história.
    const anos = [...new Set([
        ...filtrados.map(l => l.releaseYear ?? 0),
        ...(filtrando ? [] : [...momentos.map(m => m.ano), ...premios.map(p => p.ano)]),
    ])].filter(Boolean).sort((a, b) => b - a)

    function marcar(id: string, marca: MarcaMusica) {
        const ligado = !marcas[marca].includes(id)
        alternarMarcaMusica(id, marca)
        trackConteudoMarcado({ tipo: 'release', estado: marca === 'ouvi' ? 'listened' : 'favorite', acao: ligado ? 'adicionar' : 'remover', comConta: false })
    }

    function irPara(ano: number) {
        setVisao('linha')
        setFiltro('tudo')
        setTudo(true)
        requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`em-musica-${ano}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })))
    }

    const faixa = (l: Lancamento) => {
        const player = enderecoDoPlayer(l.spotifyUrl)
        const aberto = tocando === l.id
        const ouvi = marcas.ouvi.includes(l.id)
        const amei = marcas.favorita.includes(l.id)
        const capa = (
            <>
                {l.coverUrl && <Image src={l.coverUrl} alt="" fill sizes="56px" className="object-cover" unoptimized />}
                <span aria-hidden className="absolute inset-0 m-auto flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[10px] text-black">{aberto ? '■' : '▶'}</span>
            </>
        )
        return (
            <li key={l.id} className={`min-w-0 border border-border bg-surface p-2 ${aberto ? 'col-span-full' : ''}`}>
                <div className="flex items-center gap-2.5">
                    {player ? (
                        <button type="button" onClick={() => setTocando(aberto ? '' : l.id)} aria-expanded={aberto} aria-label={t('ouvir', { titulo: l.title })} className="relative h-14 w-14 shrink-0 overflow-hidden bg-border">{capa}</button>
                    ) : (
                        <a href={l.spotifyUrl} target="_blank" rel="noopener noreferrer" aria-label={t('ouvir', { titulo: l.title })} className="relative h-14 w-14 shrink-0 overflow-hidden bg-border">{capa}</a>
                    )}
                    <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-[13.5px] font-bold leading-snug">{l.title}</p>
                        <p className="text-[12px] text-muted">{t(`tipo.${NOME_DO_TIPO[l.type]}`)}{l.releaseYear ? ` · ${l.releaseYear}` : ''}</p>
                        {l.articleHref && <Link href={l.articleHref} className="text-[12px] font-bold underline underline-offset-2">{t('artigo')}</Link>}
                    </div>
                    <button type="button" aria-pressed={ouvi} aria-label={`${t('jaOuvi')}: ${l.title}`} title={t('jaOuvi')} onClick={() => marcar(l.id, 'ouvi')}
                        className={`${REDONDO} ${ouvi ? 'text-[#0d0b0f]' : 'border-border-strong text-muted'}`} style={ouvi ? { background: accent, borderColor: accent } : undefined}>✓</button>
                    <button type="button" aria-pressed={amei} aria-label={`${t('favorita')}: ${l.title}`} title={t('favorita')} onClick={() => marcar(l.id, 'favorita')}
                        className={`${REDONDO} ${amei ? '' : 'border-border-strong text-muted'}`} style={amei ? { borderColor: accent, color: accent } : undefined}>♥</button>
                </div>
                {aberto && player && (
                    <iframe src={player} title={l.title} height={l.type === 'SINGLE' ? 152 : 352} loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" className="mt-2 w-full border-0" />
                )}
            </li>
        )
    }

    return (
        <div data-bloco="ficha-em-musica">
            <div className="flex items-end justify-between gap-4 border-t-2 pt-4" style={{ borderColor: accent }}>
                <div className="min-w-0">
                    <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-muted">{t('solo')} · {primeiro}–{ultimo}</p>
                    <h2 className="mt-1.5 font-[family-name:var(--font-playfair)] text-[24px] font-black leading-tight sm:text-[34px]">{titulo}</h2>
                </div>
                <div className="flex shrink-0 items-center gap-3" role="status">
                    <span aria-hidden className="flex h-14 w-14 items-center justify-center rounded-full" style={{ background: `conic-gradient(${accent} 0 ${(ouvidos / lancamentos.length) * 100}%, var(--color-border) 0)` }}>
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-bg)] text-[12px] font-black">{ouvidos}/{lancamentos.length}</span>
                    </span>
                    <p className="sr-only text-[12px] text-muted sm:not-sr-only">
                        <strong className="block text-[14px] text-foreground">{t('placar', { count: ouvidos })}</strong>
                        {t('favoritas', { count: favoritas })}
                    </p>
                </div>
            </div>

            <div className="mt-5 bg-[#17131b] px-2 pb-1 pt-3 sm:px-4">
                <ol className="flex items-end gap-1 sm:gap-2">
                    {faixaDeAnos.map(ano => {
                        const doAno = lancamentos.filter(l => l.releaseYear === ano)
                        const premiado = premios.filter(p => p.ano === ano).length
                        return (
                            <li key={ano} className="min-w-0 flex-1">
                                <button type="button" disabled={!doAno.length} onClick={() => irPara(ano)} aria-label={t('mapaAno', { ano, count: doAno.length })}
                                    className="flex h-[60px] w-full flex-wrap-reverse content-start justify-center gap-0.5 border-b-2 border-white/15 pb-1 sm:h-[132px] sm:gap-1">
                                    {doAno.slice(0, 6).map(l => {
                                        const ouvi = marcas.ouvi.includes(l.id)
                                        return (
                                            <span key={l.id} className="relative block h-2 w-full overflow-hidden rounded-[3px] sm:h-[38px] sm:w-[38px] sm:rounded-md"
                                                style={{ background: ouvi ? accent : l.type === 'ALBUM' ? '#ffb800' : '#6d6475' }}>
                                                {l.coverUrl && <Image src={l.coverUrl} alt="" fill sizes="38px" unoptimized className={`hidden object-cover sm:block ${ouvi ? 'opacity-35' : ''}`} />}
                                                {ouvi && <span aria-hidden className="absolute inset-0 hidden items-center justify-center font-black text-white sm:flex">✓</span>}
                                            </span>
                                        )
                                    })}
                                </button>
                                <span aria-hidden className="block pt-1 text-center font-mono text-[10px] font-bold text-white/55 sm:text-[11px]">{premiado > 0 && '🏆 '}<span className={faixaDeAnos.length > 8 && ano !== primeiro && ano !== ultimo ? 'hidden sm:inline' : ''}>{ano}</span></span>
                            </li>
                        )
                    })}
                </ol>
            </div>

            {clipes && (
                <div className="mt-6">
                    <p className="mb-3 font-mono text-[11px] font-black uppercase tracking-[0.14em]">{t('comece')}</p>
                    <div>{clipes}</div>
                </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-2">
                <div className="mr-1 flex rounded-full bg-surface p-1" role="group" aria-label={t('visao')}>
                    {(['linha', 'lista'] as const).map(v => (
                        <button key={v} type="button" aria-pressed={visao === v} onClick={() => setVisao(v)}
                            className={`min-h-9 rounded-full px-3.5 text-[12.5px] font-extrabold ${visao === v ? 'bg-[var(--color-bg)] shadow-sm' : 'text-muted'}`}>{t(v)}</button>
                    ))}
                </div>
                {(['tudo', 'naoOuvi', 'favoritas', temAlbum && 'albuns'].filter(Boolean) as Filtro[]).map(f => (
                    <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)}
                        className={`${PILULA} ${filtro === f ? 'border-foreground bg-foreground text-[var(--color-bg)]' : 'border-border text-muted'}`}>{t(`filtro.${f}`)}</button>
                ))}
            </div>

            {filtrados.length === 0 && <p className="py-8 text-center text-[14px] text-muted">{t('nenhum')}</p>}

            {visao === 'lista' ? (
                <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-2 lg:grid-cols-2">{filtrados.map(faixa)}</ul>
            ) : (
                <ol className="mt-5">
                    {anos.map((ano, i) => {
                        const doAno = filtrados.filter(l => l.releaseYear === ano)
                        const historia = filtrando ? [] : momentos.filter(m => m.ano === ano)
                        const trofeus = filtrando ? [] : premios.filter(p => p.ano === ano)
                        const escondido = !tudo && !filtrando && i >= ANOS_INICIAIS
                        return (
                            <li key={ano} id={`em-musica-${ano}`} className={`scroll-mt-28 border-l-2 border-border pl-4 sm:grid-cols-[96px_minmax(0,1fr)] sm:border-l-0 sm:pl-0 ${escondido ? 'hidden' : 'sm:grid'}`}>
                                <p className="relative pb-2 sm:border-r-2 sm:border-border sm:pb-0 sm:pt-1">
                                    <span aria-hidden className="absolute -left-[22px] top-2 h-2.5 w-2.5 rounded-full sm:-right-[6px] sm:left-auto sm:top-3" style={{ background: accent }} />
                                    <span className="font-[family-name:var(--font-playfair)] text-[23px] font-black sm:text-[30px]" style={{ color: accent }}>{ano}</span>
                                </p>
                                <div className="min-w-0 pb-7 sm:pl-6">
                                    {historia.map(m => (
                                        <div key={m.titulo} className="mb-3">
                                            <h3 className="font-[family-name:var(--font-playfair)] text-[17px] font-bold leading-snug sm:text-[22px]">{m.titulo}</h3>
                                            {m.fala && (
                                                <blockquote className="mt-2 border-l-2 pl-3 text-[14px] leading-6" style={{ borderColor: accent }}>
                                                    “{m.fala}”{m.quem && <footer className="text-[12px] text-muted">{m.quem}</footer>}
                                                </blockquote>
                                            )}
                                            <a href="#carreira" className="mt-1 inline-block text-[12px] font-bold underline underline-offset-2">{t('capitulo')}</a>
                                        </div>
                                    ))}
                                    {doAno.length > 0 && <ul className="grid grid-cols-[minmax(0,1fr)] gap-2 lg:grid-cols-2">{doAno.map(faixa)}</ul>}
                                    {trofeus.length > 0 && (
                                        <ul className="mt-2.5 flex flex-wrap gap-2">
                                            {trofeus.map((p, j) => (
                                                <li key={j} className="border border-[#d9a21b]/60 px-2.5 py-1.5 text-[12px]">🏆 <strong>{p.categoria}</strong>{p.obra ? ` · ${p.obra}` : ''}{p.evento && <span className="text-muted"> · {p.evento}</span>}</li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </li>
                        )
                    })}
                </ol>
            )}

            {visao === 'linha' && !tudo && !filtrando && anos.length > ANOS_INICIAIS && (
                <button type="button" onClick={() => setTudo(true)} className="min-h-11 w-full border text-[13px] font-extrabold" style={{ borderColor: accent }}>
                    {t('verMais', { de: anos[anos.length - 1], ate: anos[ANOS_INICIAIS] })}
                </button>
            )}

            {rodape && <div className="mt-8">{rodape}</div>}
        </div>
    )
}
