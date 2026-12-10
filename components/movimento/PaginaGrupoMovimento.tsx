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
import { getGroupBySlug } from '@/lib/wordpress/groups'
import type { WPGroup } from '@/lib/wordpress/types'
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

function Capitulos({ itens }: { itens: Capitulo[] }) {
    return (
        <div className={`${COLUNA} py-12 sm:py-16`}>
            <ol className="mx-auto max-w-[760px] space-y-10">
                {itens.map(c => (
                    <li key={c.title} className="border-l-[3px] border-accent pl-5">
                        <p className="font-mono text-[12px] font-black text-accent">{c.period}</p>
                        <h2 className="mt-1 font-serif text-[26px] font-bold leading-tight sm:text-[34px]">{c.title}</h2>
                        <p className="mt-3 text-[16px] leading-7 text-foreground-subtle">{c.description}</p>
                        {c.quote_text && (
                            <blockquote className="mt-4 font-serif text-[20px] italic leading-snug">
                                “{c.quote_text}”
                                <footer className="mt-1.5 font-sans text-[12px] not-italic text-muted">
                                    {c.quote_author}{c.quote_context ? ` · ${c.quote_context}` : ''}
                                </footer>
                            </blockquote>
                        )}
                    </li>
                ))}
            </ol>
        </div>
    )
}

export async function PaginaGrupoMovimento({ slug }: { slug: string }) {
    const pagina = GRUPOS_EM_MOVIMENTO[slug]
    const grupo = pagina ? await getGroupBySlug(slug) : null
    if (!pagina?.trechos || !grupo) notFound()
    const integrantes = await getArtistsByIds(grupo.acf?.members ?? [])
    const capitulos = grupo.acf?.story_chapters ?? []
    const numeros = (grupo.acf?.key_metrics ?? []).slice(0, 4)
    const creditos = [pagina.credito, ...(pagina.outrosCreditos ?? [])]
    const { chegada, integrantes: closes, juntas, palco } = pagina.trechos

    return (
        <article>
            <header className={`${COLUNA} py-8 sm:py-12`}>
                <p className={`${KICKER} !text-accent`}>Especial · em movimento</p>
                <h1 className="mt-2 font-serif text-[48px] font-bold leading-none sm:text-[88px]">{pagina.nome}<span className="text-accent">.</span></h1>
                <p className="mt-4 max-w-[720px] text-[17px] leading-7 text-foreground-subtle">{firstSentence(stripHtml(grupo.content.rendered))}</p>
                {numeros.length > 0 && (
                    <dl className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-4">
                        {numeros.map(n => (
                            <div key={n.label} className="flex flex-col-reverse justify-end bg-background p-4">
                                <dt className="mt-1 text-[12px] leading-snug text-muted">{n.label}</dt>
                                <dd className="text-[22px] font-black tracking-tight sm:text-[28px]">{n.value}</dd>
                            </div>
                        ))}
                    </dl>
                )}
            </header>

            <FilmeNaRolagem pagina={pagina} trecho={chegada} />
            <Capitulos itens={capitulos.slice(0, 3)} />
            <Anuncio posicao="movimento_grupo_1" />

            <FilmeNaRolagem pagina={pagina} trecho={closes} />
            {integrantes.length > 0 && (
                <section className={`${COLUNA} py-12 sm:py-16`}>
                    <p className={KICKER}>Quem é quem</p>
                    <h2 className="mt-2 font-serif text-[28px] font-bold sm:text-[40px]">As integrantes</h2>
                    <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                        {integrantes.map(a => {
                            const foto = getWPImage(undefined, a.featured_image_url)
                            const nome = stripHtml(a.title.rendered)
                            return (
                                <li key={a.id}>
                                    <Link href={`/artists/${a.slug}`} data-bloco="movimento-integrante" className="group block">
                                        <span className="relative block aspect-[3/4] overflow-hidden rounded-xl bg-surface">
                                            {foto && <Image src={foto.src} alt={foto.alt || nome} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />}
                                        </span>
                                        <span className="mt-2 block text-[15px] font-extrabold group-hover:text-accent">{nome} →</span>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </section>
            )}
            <Anuncio posicao="movimento_grupo_2" />

            <FilmeNaRolagem pagina={pagina} trecho={juntas} />
            <Capitulos itens={capitulos.slice(3)} />
            <Anuncio posicao="movimento_grupo_3" />

            <FilmeNaRolagem pagina={pagina} trecho={palco} />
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
