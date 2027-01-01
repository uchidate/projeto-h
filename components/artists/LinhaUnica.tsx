'use client'

import { useState, useSyncExternalStore, type ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { type MomentoDoAno, type PremioDoAno } from '@/lib/artists/emMusica'
import { chaveDoItem, destaqueDoAno, FAIXAS, type Faixa, type ItemDaLinha } from '@/lib/artists/linhaUnica'
import { alternarMarcaMusica, assinarMarcasMusica, marcasMusica, marcasMusicaNoServidor, type MarcaMusica } from '@/lib/musica/marcadas'
import { alternarMarca, assinarMarcas, marcas as marcasDeObra, marcasNoServidor, type Marca } from '@/lib/obras/marcadas'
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

import { ANOS_INICIAIS, POR_ANO } from './linha-unica/comum'
import { CabecalhoDaLinha } from './linha-unica/CabecalhoDaLinha'
import { CartaoDaLinha } from './linha-unica/CartaoDaLinha'
import { EraDoAno } from './linha-unica/EraDoAno'
import { FiltrosDaLinha } from './linha-unica/FiltrosDaLinha'
import { MapaDosAnos } from './linha-unica/MapaDosAnos'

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

    const cartao = (item: ItemDaLinha) => (
        <CartaoDaLinha item={item} t={t} locale={locale} accent={accent} nome={nome} tocando={tocando} setTocando={setTocando}
            musicasMarcadas={musicasMarcadas} obrasMarcadas={obrasMarcadas} marcarMusica={marcarMusica} marcarObra={marcarObra} />
    )

    return (
        <div data-bloco="ficha-linha-unica">
            <CabecalhoDaLinha t={t} titulo={titulo} alternativas={alternativas} accent={accent} primeiro={primeiro} ultimo={ultimo} nomeDoArtista={nomeDoArtista}
                musicas={musicas} obras={obras} premios={premios} ouvidas={ouvidas} vistas={vistas} total={total} feitas={feitas} />

            <MapaDosAnos t={t} faixas={faixas} faixaDeAnos={faixaDeAnos} itens={itens} premios={premios} anosComAlgo={anosComAlgo}
                estreiaDoGrupo={estreiaDoGrupo} primeiro={primeiro} ultimo={ultimo} nome={nome} irPara={irPara} />

            <FiltrosDaLinha t={t} faixas={faixas} temPremios={premios.length > 0} ocultas={ocultas} antigas={antigas} nome={nome}
                alternar={alternar} inverter={() => setAntigas(a => !a)} />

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
                            <EraDoAno ano={ano} indice={indice} idade={idade} estreia={estreia} historia={historia} trofeus={trofeus} destaque={destaque} grupo={grupo} t={t}
                                cartaoDoDestaque={destaque ? cartao(destaque) : null} />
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
