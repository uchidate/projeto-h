/* eslint-disable @next/next/no-img-element -- imagem de qualquer origem com licença, já dimensionada por quem publica */
import { comPt } from '@/lib/i18n/alternates'
import { Fragment } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from '@/components/i18n/LocalizedLink'
import { doramasDaPagina, type Bloco, type Capitulo, type PaginaEmMovimento } from '@/lib/movimento/paginas'
import { buscarDoramas, buscarVinculos, type Dorama, type Vinculos } from '@/lib/movimento/doramas'
import { buscarPagina, especialDe } from '@/lib/movimento/receitas'
import { Contador, FaixaGigante, LinhaQuePreenche, Revelar, TextoQueAcende } from './Animacoes'
import { Anuncio } from './Anuncio'
import { LojaDoEspecial } from './LojaDoEspecial'
import { Cartas, Mosaico, Teste } from './Brincadeiras'
import { CapaDosCapitulos, fotoDoQuadro } from './CapaDosCapitulos'
import { Creditos } from './Creditos'
import { CartaoDorama, Humor, Maratona } from './Doramas'
import { FilmeNaRolagem } from './FilmeNaRolagem'
import { Palco } from './Palco'

const KICKER = 'font-mono text-[11px] font-black uppercase tracking-[0.14em] text-accent'

export async function metadataDoTema(slug: string): Promise<Metadata> {
    const [pagina, item] = await Promise.all([buscarPagina('tema', slug), especialDe('tema', slug)])
    if (!pagina || !item) return {}
    const url = `/pt/especiais/${slug}`
    // Especial por assunto é conteúdo próprio, com fontes: entra no Google (as páginas "em movimento" de ficha, não).
    return {
        title: pagina.nome,
        description: pagina.resumo,
        alternates: comPt({ canonical: url }),
        openGraph: { type: 'article', title: pagina.nome, description: pagina.resumo, url, images: [item.capa] },
        twitter: { card: 'summary_large_image', title: pagina.nome, description: pagina.resumo, images: [item.capa] },
    }
}

type CapituloNumerado = Capitulo & { numero: number; total: number }

function Desenhar({ bloco, pagina, posicao, doramas, vinculos, capitulo }: { bloco: Bloco; pagina: PaginaEmMovimento; posicao: number; doramas: Map<string, Dorama>; vinculos: Map<string, Vinculos | null>; capitulo?: CapituloNumerado }) {
    switch (bloco.tipo) {
        case 'dorama': {
            const dorama = doramas.get(bloco.slug)
            return dorama ? <CartaoDorama dorama={dorama} olho={bloco.olho} titulo={bloco.titulo} texto={bloco.texto} vinculos={vinculos.get(bloco.slug)} /> : null
        }
        case 'humor': {
            const opcoes = bloco.opcoes.flatMap(o => { const dorama = doramas.get(o.slug); return dorama ? [{ ...o, dorama }] : [] })
            return opcoes.length ? <Humor titulo={bloco.titulo} opcoes={opcoes} /> : null
        }
        case 'maratona': {
            const lista = bloco.doramas.flatMap(s => doramas.get(s) ?? [])
            return lista.length ? <Maratona titulo={bloco.titulo} doramas={lista} /> : null
        }
        case 'video':
            if (!capitulo) return <FilmeNaRolagem pagina={pagina} trecho={{ de: bloco.de, ate: bloco.ate }} cheio={bloco.cheio} />
            return (
                <>
                    <div id={`cap-${capitulo.numero}`}><FilmeNaRolagem pagina={pagina} trecho={{ de: bloco.de, ate: bloco.ate }} cheio={bloco.cheio} capitulo={capitulo} /></div>
                    <span id={`cap-${capitulo.numero}-fim`} className="block scroll-mt-20" />
                </>
            )
        case 'cartas':
            return <Cartas titulo={bloco.titulo} itens={bloco.itens.map(c => ({ ...c, foto: fotoDoQuadro(pagina, c.quadro) }))} />
        case 'mosaico':
            return <Mosaico titulo={bloco.titulo} fotos={bloco.quadros.map(q => fotoDoQuadro(pagina, q))} />
        case 'teste':
            return <Teste titulo={bloco.titulo} perguntas={bloco.perguntas} resultados={bloco.resultados.map(r => ({ ...r, foto: fotoDoQuadro(pagina, r.quadro), dorama: doramas.get(r.slug)?.titulo }))} />
        case 'palco':
            return <Palco grupo={bloco.grupo} texto={bloco.texto} href={bloco.href} musicas={bloco.musicas} foto={fotoDoQuadro(pagina, bloco.quadro)} />
        case 'anuncio':
            return <Anuncio posicao={`movimento_tema_${posicao}`} />
        case 'faixa':
            return <FaixaGigante palavras={bloco.palavras} />
        case 'texto':
            return (
                <section className="page-wrap py-12 sm:py-20">
                    <div className="mx-auto max-w-[820px]">
                        <Revelar>
                            {bloco.olho && <p className={KICKER}>{bloco.olho}</p>}
                            <h2 className="mt-2 font-serif text-[34px] font-bold leading-[1.05] sm:text-[52px]">{bloco.titulo}</h2>
                        </Revelar>
                        {bloco.paragrafos.map((t, i) => (
                            <Revelar key={t} atraso={i * 100}><p className="mt-4 text-[17px] leading-8 text-foreground-subtle sm:text-[19px]">{t}</p></Revelar>
                        ))}
                        {bloco.links && (
                            <ul className="mt-6 flex flex-wrap gap-2">
                                {bloco.links.map(l => <li key={l.href}><Link href={l.href} className="inline-block rounded-full border border-border px-4 py-2 text-[14px] font-bold hover:border-accent hover:text-accent">{l.texto} →</Link></li>)}
                            </ul>
                        )}
                    </div>
                </section>
            )
        case 'linha':
            return (
                <section className="page-wrap py-12 sm:py-20">
                    <div className="mx-auto max-w-[820px]">
                        <LinhaQuePreenche>
                            <ol className="space-y-14">
                                {bloco.itens.map(i => (
                                    <li key={i.titulo}>
                                        <Revelar de="direita">
                                            <p className="font-mono text-[13px] font-black text-accent">{i.periodo}</p>
                                            <h3 className="mt-1 font-serif text-[26px] font-bold leading-tight sm:text-[36px]">{i.titulo}</h3>
                                            <p className="mt-2 text-[16px] leading-7 text-foreground-subtle sm:text-[18px]">{i.texto}</p>
                                        </Revelar>
                                    </li>
                                ))}
                            </ol>
                        </LinhaQuePreenche>
                    </div>
                </section>
            )
        case 'numeros':
            return (
                <section className="page-wrap py-14 sm:py-20">
                    {bloco.titulo && <Revelar><h2 className="font-serif text-[34px] font-bold sm:text-[52px]">{bloco.titulo}</h2></Revelar>}
                    <dl className="mt-8 grid gap-10 sm:grid-cols-2">
                        {bloco.itens.map((n, i) => (
                            <Revelar key={n.label} atraso={i * 120}>
                                <div className="flex flex-col-reverse">
                                    <dt className="mt-2 max-w-[360px] text-[16px] font-bold leading-snug">{n.label}</dt>
                                    <dd className="text-[68px] font-black leading-none tracking-[-0.05em] text-accent sm:text-[104px]"><Contador valor={n.valor} /></dd>
                                </div>
                            </Revelar>
                        ))}
                    </dl>
                </section>
            )
        case 'frase':
            return (
                <section className="page-wrap py-10 sm:py-14">
                    <blockquote className="mx-auto max-w-[900px] rounded-2xl bg-[#0b0908] p-7 text-white sm:p-12">
                        <TextoQueAcende texto={`“${bloco.texto}”`} className="font-serif text-[26px] italic leading-snug sm:text-[38px]" />
                        <footer className="mt-5 text-[13px] text-white/60">
                            <a href={bloco.fonte} target="_blank" rel="noopener noreferrer" className="underline"><b className="text-accent">{bloco.autor}</b></a>
                        </footer>
                    </blockquote>
                </section>
            )
        case 'imagem':
            return (
                <figure className="page-wrap py-8">
                    <Revelar>
                        <img src={bloco.url} alt={bloco.legenda} loading="lazy" className="mx-auto max-h-[80svh] w-auto rounded-2xl" />
                        <figcaption className="mt-3 text-center text-[13px] text-muted">
                            {bloco.legenda} · {bloco.fonte ? <a href={bloco.fonte} target="_blank" rel="noopener noreferrer" className="underline">{bloco.credito}</a> : bloco.credito}
                        </figcaption>
                    </Revelar>
                </figure>
            )
    }
}

export async function PaginaTema({ slug }: { slug: string }) {
    const pagina = await buscarPagina('tema', slug)
    if (!pagina?.blocos) notFound()
    const [doramas, vinculos] = await Promise.all([
        buscarDoramas(doramasDaPagina(pagina.blocos)),
        Promise.all(pagina.blocos.flatMap(b => b.tipo === 'dorama' && b.artista ? [buscarVinculos(b.artista, b.slug).then(v => [b.slug, v] as const)] : []))
            .then(pares => new Map(pares)),
    ])
    const comCapitulo = pagina.blocos.flatMap(b => b.tipo === 'video' && b.capitulo ? [{ bloco: b, capitulo: b.capitulo }] : [])
    const capitulos = new Map<Bloco, CapituloNumerado>(comCapitulo.map((c, i) => [c.bloco, { ...c.capitulo, numero: i + 1, total: comCapitulo.length }]))
    // Loja em dois pontos: logo depois do primeiro anúncio (meio da leitura) e no fim, antes das fontes.
    const meio = pagina.blocos.findIndex(b => b.tipo === 'anuncio')
    const series = doramasDaPagina(pagina.blocos).flatMap(s => { const d = doramas.get(s); return d ? [{ slug: s, titulo: d.titulo }] : [] })
    const loja = (i: number) => series[i] && (
        <div className="page-wrap py-4"><LojaDoEspecial dorama={series[i].titulo} contexto={`especial:${slug}:${series[i].slug}`} /></div>
    )
    return (
        <article>
            <header className="page-wrap py-7 sm:py-14">
                <p className={KICKER}>Especial{capitulos.size > 0 && ` · ${capitulos.size} capítulos`}</p>
                <h1 className="mt-2 max-w-[18ch] font-serif text-[40px] font-bold leading-[1.02] sm:text-[80px]">{pagina.nome}<span className="text-accent">.</span></h1>
                {pagina.resumo && <p className="mt-3 max-w-[720px] text-[17px] leading-7 text-foreground-subtle sm:text-[19px] sm:leading-8">{pagina.resumo}</p>}
                {capitulos.size > 0 && <CapaDosCapitulos capitulos={[...capitulos.values()]} pagina={pagina} />}
            </header>
            {pagina.blocos.map((bloco, i) => (
                <Fragment key={`${bloco.tipo}-${i}`}>
                    <Desenhar bloco={bloco} pagina={pagina} posicao={i} doramas={doramas} vinculos={vinculos} capitulo={capitulos.get(bloco)} />
                    {i === meio && loja(0)}
                </Fragment>
            ))}
            {loja(series.length > 1 ? 1 : 0)}
            <footer className="page-wrap flex flex-col gap-5 border-t border-border py-10">
                <div>
                    <p className={KICKER}>Fontes</p>
                    <ul className="mt-2 space-y-1 text-[13px] text-muted">
                        {pagina.fontes?.map(f => <li key={f.url}><a href={f.url} target="_blank" rel="noopener noreferrer" className="underline">{f.texto}</a></li>)}
                    </ul>
                </div>
                {pagina.creditos?.length > 0 && <Creditos creditos={pagina.creditos} />}
            </footer>
        </article>
    )
}
