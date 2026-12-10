import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Link from '@/components/i18n/LocalizedLink'
import { AdSlotInline } from '@/components/ui/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import { GRUPOS_EM_MOVIMENTO } from '@/lib/movimento/paginas'
import { firstSentence } from '@/lib/seo/firstSentence'
import { getWPImage, stripHtml } from '@/lib/utils'
import { getArtistsByIds } from '@/lib/wordpress/artists'
import { getMusicReleases } from '@/lib/wordpress/music'
import { getPosts } from '@/lib/wordpress/posts'
import { getGroupBySlug } from '@/lib/wordpress/groups'
import type { WPGroup } from '@/lib/wordpress/types'
import { CarrosselNaRolagem, Contador, FaixaGigante, LinhaQuePreenche, Revelar, TextoQueAcende } from './Animacoes'
import { FilmeNaRolagem } from './FilmeNaRolagem'

type Capitulo = NonNullable<NonNullable<WPGroup['acf']>['story_chapters']>[number]

const COLUNA = 'page-wrap'
const KICKER = 'font-mono text-[11px] font-black uppercase tracking-[0.14em] text-muted'

export function metadataDoGrupoEmMovimento(slug: string): Metadata {
    const pagina = GRUPOS_EM_MOVIMENTO[slug]
    if (!pagina) return {}
    return {
        title: `${pagina.nome} em movimento`,
        description: `A trajetória do ${pagina.nome} em vídeos que andam com a sua rolagem.`,
        robots: { index: false, follow: true },
        alternates: { canonical: `/groups/${slug}/movimento` },
    }
}

function Anuncio({ posicao }: { posicao: string }) {
    const slot = ADSENSE.slots.inline
    return (
        <div className={`${COLUNA} py-6`}>
            {/* Fora da produção o Google não entrega anúncio: a caixa mostra onde ele entra. */}
            {process.env.NODE_ENV !== 'production'
                ? <div className="flex h-[250px] items-center justify-center rounded-lg border-2 border-dashed border-border font-mono text-[12px] uppercase tracking-[0.2em] text-muted">Anúncio</div>
                : slot && <AdSlotInline slot={slot} layout="content" analyticsPlacement={posicao} />}
        </div>
    )
}

function Titulo({ olho, children }: { olho: string; children: React.ReactNode }) {
    return (
        <Revelar>
            <p className={`${KICKER} !text-accent`}>{olho}</p>
            <h2 className="mt-2 font-serif text-[34px] font-bold leading-[1.02] sm:text-[56px]">{children}</h2>
        </Revelar>
    )
}

function Capitulos({ itens }: { itens: Capitulo[] }) {
    return (
        <div className={`${COLUNA} py-12 sm:py-20`}>
            <div className="mx-auto max-w-[820px]">
                <LinhaQuePreenche>
                    <ol className="space-y-16 sm:space-y-24">
                        {itens.map(c => (
                            <li key={c.title} className="relative">
                                <Revelar de="direita">
                                    {/* Ano gigante, vazado, atrás do título. */}
                                    <p className="text-[64px] font-black leading-none tracking-[-0.05em] text-transparent [-webkit-text-stroke:1.5px_var(--color-accent)] sm:text-[112px]">{c.period?.slice(0, 4)}</p>
                                    <p className="-mt-2 font-mono text-[12px] font-black text-accent">{c.period}</p>
                                    <h3 className="mt-2 font-serif text-[27px] font-bold leading-tight sm:text-[38px]">{c.title}</h3>
                                </Revelar>
                                <Revelar atraso={150}>
                                    <p className="mt-3 text-[16px] leading-7 text-foreground-subtle sm:text-[18px] sm:leading-8">{c.description}</p>
                                </Revelar>
                                {c.quote_text && (
                                    <blockquote className="mt-7 rounded-2xl bg-[#0b0908] p-6 text-white sm:p-9">
                                        <TextoQueAcende texto={`“${c.quote_text}”`} className="font-serif text-[24px] italic leading-snug sm:text-[32px]" />
                                        <footer className="mt-4 text-[12px] text-white/60">
                                            <b className="text-accent">{c.quote_author}</b>{c.quote_context ? ` · ${c.quote_context}` : ''}
                                        </footer>
                                    </blockquote>
                                )}
                            </li>
                        ))}
                    </ol>
                </LinhaQuePreenche>
            </div>
        </div>
    )
}

export async function PaginaGrupoMovimento({ slug }: { slug: string }) {
    const pagina = GRUPOS_EM_MOVIMENTO[slug]
    const grupo = pagina ? await getGroupBySlug(slug) : null
    if (!pagina?.trechos || !grupo) notFound()
    const [integrantes, lancamentos, { items: noticias }] = await Promise.all([
        getArtistsByIds(grupo.acf?.members ?? []),
        getMusicReleases({ groupId: grupo.id }),
        getPosts({ mentionsType: 'group', mentionsSlug: slug, perPage: 3, orderby: 'date', includeContent: false }),
    ])
    const capitulos = grupo.acf?.story_chapters ?? []
    const metricas = grupo.acf?.key_metrics ?? []
    const numeros = metricas.slice(0, 4)
    const maisNumeros = metricas.slice(4)
    // "HISTÓRICO|ano|texto" repete a linha do tempo: aqui entram só as curiosidades soltas.
    const curiosidades = (grupo.acf?.curiosidades ?? []).filter(c => !c.includes('|')).slice(0, 4)
    const significado = grupo.acf?.name_meaning
    const fandom = grupo.acf?.fandom_name
    const discos = lancamentos.filter(l => l.cover_url).slice(0, 14)
    const creditos = [pagina.credito, ...(pagina.outrosCreditos ?? [])]
    const { chegada, integrantes: closes, juntas, palco } = pagina.trechos

    return (
        <article>
            <header className={`${COLUNA} py-8 sm:py-12`}>
                <p className={`${KICKER} !text-accent`}>Especial · em movimento</p>
                <h1 className="mt-2 font-serif text-[56px] font-bold leading-none sm:text-[120px]">{pagina.nome}<span className="text-accent">.</span></h1>
                <p className="mt-4 max-w-[720px] text-[17px] leading-7 text-foreground-subtle">{firstSentence(stripHtml(grupo.content.rendered))}</p>
                {numeros.length > 0 && (
                    <dl className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-4">
                        {numeros.map(n => (
                            <div key={n.label} className="flex flex-col-reverse justify-end bg-background p-4">
                                <dt className="mt-1 text-[12px] leading-snug text-muted">{n.label}</dt>
                                <dd className="text-[22px] font-black tracking-tight sm:text-[28px]"><Contador valor={n.value} /></dd>
                            </div>
                        ))}
                    </dl>
                )}
            </header>

            <FilmeNaRolagem pagina={pagina} trecho={chegada} />
            <FaixaGigante palavras={[pagina.nome, ...(fandom ? [fandom] : [])]} />
            {significado && (
                <section className="overflow-hidden">
                    <div className="grid grid-cols-2 text-center text-[13vw] font-black uppercase leading-none tracking-[-0.04em] sm:text-[110px]">
                        <Revelar de="esquerda" className="bg-[#0b0908] py-10 text-white">Black</Revelar>
                        <Revelar de="direita" className="bg-accent py-10 text-[#0b0908]">Pink</Revelar>
                    </div>
                    <div className={`${COLUNA} py-12 sm:py-20`}>
                        <p className={`${KICKER} text-center !text-accent`}>O que o nome quer dizer</p>
                        <TextoQueAcende texto={significado} className="mx-auto mt-5 max-w-[860px] text-center font-serif text-[26px] leading-snug sm:text-[40px]" />
                    </div>
                </section>
            )}
            <Capitulos itens={capitulos.slice(0, 3)} />
            <Anuncio posicao="movimento_grupo_1" />

            <FilmeNaRolagem pagina={pagina} trecho={closes} />
            {integrantes.length > 0 && (
                <section className={`${COLUNA} py-12 sm:py-20`}>
                    <Titulo olho="Quem é quem">As integrantes</Titulo>
                    <ul className="mt-8 grid grid-cols-2 gap-3 pb-8 md:grid-cols-4">
                        {integrantes.map((a, i) => {
                            const foto = getWPImage(undefined, a.featured_image_url)
                            const nome = stripHtml(a.title.rendered)
                            return (
                                <li key={a.id} className={i % 2 ? 'translate-y-8' : ''}>
                                  <Revelar atraso={i * 130}>
                                    <Link href={`/artists/${a.slug}`} data-bloco="movimento-integrante" className="group block">
                                        <span className="relative block aspect-[3/4] overflow-hidden rounded-xl bg-surface">
                                            {foto && <Image src={foto.src} alt={foto.alt || nome} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />}
                                        </span>
                                        <span className="mt-2 block text-[15px] font-extrabold group-hover:text-accent">{nome} →</span>
                                        {a.acf?.name_hangul && <span lang="ko" className="block text-[12px] text-muted">{a.acf.name_hangul}</span>}
                                    </Link>
                                  </Revelar>
                                </li>
                            )
                        })}
                    </ul>
                </section>
            )}
            {curiosidades.length > 0 && (
                <section className={`${COLUNA} py-12 sm:py-20`}>
                    <Titulo olho="Você sabia?">Curiosidades</Titulo>
                    {/* Cartões que se empilham: cada um para um pouco abaixo do anterior. */}
                    <ol className="mx-auto mt-8 max-w-[760px]">
                        {curiosidades.map((c, i) => (
                            <li key={c} className="sticky mb-6" style={{ top: `${96 + i * 18}px` }}>
                                <div className={`flex min-h-[200px] flex-col justify-between rounded-3xl p-7 shadow-xl sm:p-10 ${['bg-[#0b0908] text-white', 'bg-accent text-[#0b0908]', 'border border-border bg-surface text-foreground', 'bg-[#2b0f1d] text-white'][i % 4]}`}>
                                    <span aria-hidden className="font-mono text-[40px] font-black opacity-40">{String(i + 1).padStart(2, '0')}</span>
                                    <p className="mt-4 font-serif text-[21px] leading-snug sm:text-[28px]">{c}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
            )}
            <Anuncio posicao="movimento_grupo_2" />

            <FilmeNaRolagem pagina={pagina} trecho={juntas} />
            <Capitulos itens={capitulos.slice(3)} />
            {discos.length > 3 && (
                <CarrosselNaRolagem titulo={<><p className={`${KICKER} !text-accent`}>Discografia</p><h2 className="mt-2 font-serif text-[34px] font-bold text-white sm:text-[56px]">Disco a disco</h2></>}>
                    {discos.map(d => (
                        <li key={d.id} className="w-[68vw] shrink-0 sm:w-[320px]">
                            <a href={d.spotify_url ?? undefined} target="_blank" rel="noopener noreferrer" data-bloco="movimento-disco" className="group block">
                                <span className="relative block aspect-square overflow-hidden rounded-2xl bg-white/10">
                                    <Image src={d.cover_url!} alt={`Capa de ${d.title}`} fill unoptimized sizes="(min-width: 640px) 320px, 68vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                                </span>
                                <span className="mt-3 block text-[44px] font-black leading-none tracking-tight text-accent">{d.release_date?.slice(0, 4)}</span>
                                <span className="mt-1 block truncate text-[17px] font-bold">{d.title}</span>
                                <span className="block text-[12px] uppercase tracking-[0.14em] text-white/50">{d.release_type === 'ep' ? 'EP' : d.release_type === 'album' ? 'Álbum' : 'Single'}{d.spotify_url ? ' · ouvir ↗' : ''}</span>
                            </a>
                        </li>
                    ))}
                </CarrosselNaRolagem>
            )}
            <Anuncio posicao="movimento_grupo_3" />

            <FilmeNaRolagem pagina={pagina} trecho={palco} />
            {maisNumeros.length > 0 && (
                <section className={`${COLUNA} py-14 sm:py-24`}>
                    <Titulo olho={fandom ? `Para as ${fandom}s` : 'Em números'}>Recordes que ficaram</Titulo>
                    <dl className="mt-10 space-y-12">
                        {maisNumeros.map((n, i) => (
                            <Revelar key={n.label} de={i % 2 ? 'direita' : 'esquerda'} className={i % 2 ? 'text-right' : ''}>
                                <div className="flex flex-col-reverse">
                                    <dt className={`mt-2 max-w-[420px] text-[17px] font-bold leading-snug ${i % 2 ? 'ml-auto' : ''}`}>{n.label}</dt>
                                    <dd className="text-[76px] font-black leading-none tracking-[-0.05em] text-accent sm:text-[140px]"><Contador valor={n.value} /></dd>
                                </div>
                            </Revelar>
                        ))}
                    </dl>
                </section>
            )}
            {noticias.length > 0 && (
                <section className={`${COLUNA} border-t border-border py-12 sm:py-20`}>
                    <Titulo olho="Agora">Últimas notícias</Titulo>
                    <ul className="mt-8 grid gap-5 md:grid-cols-3">
                        {noticias.map((p, i) => {
                            const capa = getWPImage(p._embedded, p.featured_image_url)
                            return (
                                <li key={p.id}>
                                    <Revelar atraso={i * 130}>
                                        <Link href={`/blog/${p.slug}`} data-bloco="movimento-noticia" className="group block">
                                            <span className="relative block aspect-video overflow-hidden rounded-xl bg-surface">
                                                {capa && <Image src={capa.src} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
                                            </span>
                                            <span className="mt-3 block text-[17px] font-extrabold leading-snug group-hover:text-accent">{stripHtml(p.title.rendered)}</span>
                                        </Link>
                                    </Revelar>
                                </li>
                            )
                        })}
                    </ul>
                </section>
            )}
            <footer className={`${COLUNA} flex flex-col items-center gap-5 py-14 text-center`}>
                <Link href={`/groups/${slug}`} data-bloco="movimento-volta-ficha"
                    className="touch-target inline-flex h-12 items-center rounded-full bg-accent px-7 text-[15px] font-extrabold text-[#0d0b0f] hover:opacity-90">
                    Ver a ficha completa do {pagina.nome}
                </Link>
                <ul className="max-w-[640px] space-y-1 text-[12px] leading-relaxed text-muted">
                    {creditos.map(c => (
                        <li key={c.fonte}>
                            <a href={c.fonte} target="_blank" rel="noopener noreferrer" className="underline">{c.texto}</a>
                            {', '}
                            <a href={c.licencaUrl} target="_blank" rel="noopener noreferrer" className="underline">{c.licenca}</a>
                        </li>
                    ))}
                    <li>Frases nos vídeos: <a href="https://www.rollingstone.com/music/music-features/blackpink-lisa-jennie-rose-jisoo-new-music-1354784/" target="_blank" rel="noopener noreferrer" className="underline">Rolling Stone, 2022</a>, tradução do inglês.</li>
                </ul>
            </footer>
        </article>
    )
}
