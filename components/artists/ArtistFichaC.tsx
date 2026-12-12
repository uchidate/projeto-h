import { abasDoArtista } from '@/lib/artists/abas'
import { nomesDasAbas } from '@/lib/artists/nomes-das-abas'
import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { useLocale, useTranslations } from 'next-intl'
import { ADSENSE } from '@/lib/config/ads'
import { AdSlotInline } from '@/components/ui/AdSlotInline'
import { ContentStateButton } from '@/components/features/ContentStateButton'
import { CollapsibleProse } from '@/components/profiles/CollapsibleProse'
import { highlightProse } from '@/lib/profiles/highlightProse'
import { SecaoNoHallyuhub } from '@/components/artists/SecaoNoHallyuhub'
import { conteudoTemSecaoGravada, montarSecaoNoHallyuhub, secaoTemConteudo } from '@/lib/profiles/secaoNoHallyuhub'
import { formatDate, getWPImage, stripHtml } from '@/lib/utils'
import { intlLocale } from '@/lib/i18n/format'
import { localizePlace } from '@/lib/i18n/place'
import type { Locale } from '@/lib/i18n/config'
import type { WPAgency, WPArtist, WPGroup, WPPost, WPProduction } from '@/lib/wordpress/types'
import type { ArtistProfileModel } from '@/lib/profiles/artistProfile'
import { MapaConexoes, type NoMapa } from '@/components/artists/MapaConexoes'
import { GroupMVPlayer } from '@/components/groups/GroupMVPlayer'
import { GroupDiscography, type DiscographyAlbum } from '@/components/groups/GroupDiscography'
import { GroupSpotifyEmbed } from '@/components/groups/GroupSpotifyEmbed'
import { ArtistCarreira } from '@/components/artists/ArtistCarreira'
import { PremiosSelos } from '@/components/artists/PremiosSelos'
import { EmMusica } from '@/components/artists/EmMusica'
import { abrePelasObras, lancamentosDe, temCarreiraEmMusica } from '@/lib/artists/emMusica'
import { NaTela } from '@/components/artists/NaTela'
import { LinhaUnica } from '@/components/artists/LinhaUnica'
import { itensDaLinha, temLinhaUnica } from '@/lib/artists/linhaUnica'
import { obrasNaTela, temCarreiraNaTela } from '@/lib/artists/naTela'
import { grafiasAlternativas } from '@/lib/seo/grafias'
import { MarcosFaixa, temMarcosSuficientes, type Marco } from '@/components/artists/MarcosFaixa'
import { ArtistAtalhos } from '@/components/artists/ArtistAtalhos'
import { ChamadaEmMovimento } from '@/components/movimento/ChamadaEmMovimento'
import { ChamadasDeEspecial } from '@/components/movimento/ChamadasDeEspecial'
import type { ItemDoIndice } from '@/lib/movimento/paginas'

interface Props {
    /** Página em movimento deste artista, para o cartão no topo. */
    especial?: ItemDoIndice | null
    temas?: ItemDoIndice[]
    artist: WPArtist
    name: string
    image: { src: string; alt?: string; credit?: string } | null
    roleLabels: string[]
    groups: WPGroup[]
    agency?: WPAgency
    productions: WPProduction[]
    relatedPosts: WPPost[]
    relatedArtists: WPArtist[]
    discography: DiscographyAlbum[]
    /** Lançamentos do grupo atual, só para a linha do tempo única. */
    discografiaDoGrupo?: DiscographyAlbum[]
    model: ArtistProfileModel
    magra: boolean
    /** Faixa de loja no meio da ficha (após as obras). */
    lojaMeio?: ReactNode
    /** Produtos em destaque na coluna lateral da visão geral (desktop), abaixo da ficha rápida. */
    lojaLateral?: ReactNode
    /** Produto que ocupa a célula vazia da grade de prêmios (desktop). */
    lojaPremios?: ReactNode
    /** Blocos originais já renderizados, por id: entram como estão onde a ficha C não tem versão própria. */
    nodes: Record<string, ReactNode>
    /** Mini-quiz da entidade, logo depois da visão geral. */
    quiz?: ReactNode
    /** Blocos sem lugar na ficha C; ficam recolhidos, mas no HTML. */
    resto: ReactNode[]
    titulos: { dossier: string; story: string; awards: string }
}

const anoDe = (p: WPProduction) => p.acf?.year ?? (parseInt((p.acf?.release_date ?? p.date ?? '').slice(0, 4)) || 0)
const nota = (p: WPProduction) => p.acf?.rating ?? 0
const anosDoPeriodo = (periodo: string) => (periodo.match(/\d{4}/g) ?? []).map(Number)

// A proposta usa o rosa da marca em toda ficha, não a cor de destaque de cada artista.
const ROSA = 'var(--color-accent)'
const KICKER = 'font-mono text-[11px] font-black uppercase tracking-[0.14em]'
const SERIF = 'font-[family-name:var(--font-playfair)]'
const H2 = `${SERIF} text-[28px] font-bold leading-[1.05] sm:text-[38px]`
const COL = 'page-wrap'
const BOTAO = 'touch-target mt-6 inline-flex h-11 items-center border px-5 text-[14px] font-bold hover:bg-accent/10'

function Sec({ id, kicker, title, children, className = '' }: { id?: string; kicker: string; title: string; children: ReactNode; className?: string }) {
    return (
        <section id={id} className={`scroll-mt-28 border-t border-border py-12 sm:py-[72px] ${className}`}>
            <div className={COL}>
                <p className={`${KICKER} text-muted`}>{kicker}</p>
                <h2 className={`mt-2 ${H2}`}>{title}</h2>
                <div className="mt-6 sm:mt-8">{children}</div>
            </div>
        </section>
    )
}

function Anuncio({ placement }: { placement: string }) {
    const slot = ADSENSE.slots.inline
    if (!slot) return null
    return <div className={`${COL} py-4`}><AdSlotInline slot={slot} layout="content" analyticsPlacement={placement} /></div>
}

/** Reparte os capítulos em até três fases seguidas, com tamanhos o mais parecidos possível. */
function fasesDe<T>(itens: T[]): T[][] {
    const n = Math.min(3, itens.length)
    const fases: T[][] = []
    let inicio = 0
    for (let i = 0; i < n; i++) {
        const tamanho = Math.ceil((itens.length - inicio) / (n - i))
        fases.push(itens.slice(inicio, inicio + tamanho))
        inicio += tamanho
    }
    return fases
}

/**
 * Ficha C, seguindo a proposta "Página de artista v2" (Jisoo): topo com ações, abas, atalhos por intenção,
 * visão geral curta, carreira em fases, música, obras, universo e leitura. O que a proposta não mostra
 * (análise, redes, hall da fama etc.) fica recolhido em "Ficha completa", no mesmo HTML.
 */
export function ArtistFichaC({
    artist, name, image, roleLabels, groups, agency, productions, relatedPosts, relatedArtists, discography,
    model, magra, nodes, resto, titulos, quiz, lojaMeio, lojaLateral, lojaPremios, discografiaDoGrupo = [], especial, temas,
}: Props) {
    const accent = ROSA
    const locale = useLocale()
    const t = useTranslations('profile.artistC')
    const tp = useTranslations('profile')
    const tc = useTranslations('client')
    const acf = artist.acf ?? {}
    const grupo = groups[0]
    const nomeGrupo = grupo ? stripHtml(grupo.title?.rendered ?? '') : null
    const nomeAgencia = agency ? stripHtml(agency.title?.rendered ?? '') : null
    const { storyChapters, awards, keyMetrics, careerStatement, contentBefore, contentAfter } = model
    // Seção "No HallyuHub" desenhada dos dados, só quando o conteúdo gravado NÃO a traz (migração ficha a ficha; ver ops docs/decisoes/0001).
    const secaoCalculada = conteudoTemSecaoGravada(`${contentBefore} ${contentAfter}`)
        ? null
        : montarSecaoNoHallyuhub({ artistSlug: artist.slug, productions, groups, agency, acf, tituloDe: (p) => stripHtml((p as WPProduction).title?.rendered ?? '') || p.slug })
    const semAnuncio = magra

    const videos = model.videoList
    const spotify = acf.spotify ? String(acf.spotify) : ''
    const temMusica = videos.length > 0 || discography.length > 0 || !!spotify

    const comPoster = productions.map(p => ({ p, img: getWPImage(p._embedded, p.featured_image_url) })).filter(x => x.img)
    const destaques = [...comPoster].sort((a, b) => nota(b.p) - nota(a.p) || anoDe(b.p) - anoDe(a.p)).slice(0, 3)
    const tituloDe = (p: WPProduction) => stripHtml(p.title?.rendered ?? '')

    const fases = fasesDe(storyChapters).map(cap => {
        const anos = cap.flatMap(c => anosDoPeriodo(c.period))
        const periodo = anos.length > 0 ? (Math.min(...anos) === Math.max(...anos) ? String(anos[0]) : `${Math.min(...anos)}–${Math.max(...anos)}`) : cap[0].period
        return { periodo, titulo: cap[0].title, texto: cap[0].description }
    })

    const anoDe4 = (v: unknown) => parseInt(String(v ?? '').match(/\d{4}/)?.[0] ?? '') || 0
    const marcos: Marco[] = [
        anoDe4(acf.debut_date) > 0 && { ano: anoDe4(acf.debut_date), tipo: 'estreia' as const, titulo: t('marcoEstreia') },
        ...storyChapters.flatMap(c => {
            const ano = anosDoPeriodo(c.period)[0]
            return ano ? [{ ano, tipo: 'fase' as const, titulo: c.title, href: '#carreira' }] : []
        }),
        ...awards.flatMap(a => {
            const ano = anoDe4(a.year)
            return ano ? [{ ano, tipo: 'premio' as const, titulo: [a.category, a.title].filter(Boolean).join(' · ') }] : []
        }),
        ...productions.flatMap(p => {
            const ano = anoDe(p)
            const poster = getWPImage(p._embedded, p.featured_image_url)?.src
            return ano ? [{ ano, tipo: 'obra' as const, titulo: tituloDe(p), href: `/productions/${p.slug}`, img: poster }] : []
        }),
    ].filter(Boolean) as Marco[]
    const temMarcos = temMarcosSuficientes(marcos)
    const anosDosMarcos = marcos.map(m => m.ano)
    const anosMarcos = anosDosMarcos.length > 0 ? new Date().getFullYear() - Math.min(...anosDosMarcos) : 0
    const nObras = marcos.filter(m => m.tipo === 'obra').length
    const nPremios = marcos.filter(m => m.tipo === 'premio').length

    const temUniverso = relatedArtists.filter(r => r.id !== artist.id).length > 0 || !!grupo
    const temLer = relatedPosts.length > 0
    const atorPrincipalDaFicha = abrePelasObras(acf.roles, groups.length > 0, lancamentosDe(discography))
    const linhaUnica = temLinhaUnica(lancamentosDe(discography), obrasNaTela(productions), lancamentosDe(discografiaDoGrupo))
    const abas = abasDoArtista({
        linhaUnica,
        ator: atorPrincipalDaFicha, temMusica, musicas: videos.length + discography.length, obras: productions.length,
        premios: awards.length, temCarreira: fases.length > 0, temUniverso, grupo: grupo ? nomeGrupo ?? null : null,
        noticias: Math.min(3, relatedPosts.length),
        naTela: atorPrincipalDaFicha && temCarreiraNaTela(obrasNaTela(productions)),
        emMusica: !atorPrincipalDaFicha && temCarreiraEmMusica(lancamentosDe(discography)),
    }, nomesDasAbas(t))

    const atalhos = [
        temMusica && { id: 'musica', tipo: 'listen' as const, detalhe: discography[0]?.title ?? videos[0]?.title },
        productions.length > 0 && { id: 'obras', tipo: 'watch' as const, detalhe: destaques[0] ? tituloDe(destaques[0].p) : tituloDe(productions[0]) },
        temLer && { id: 'ler', tipo: 'read' as const, detalhe: stripHtml(relatedPosts[0].title?.rendered ?? '') },
        fases.length > 0 && { id: 'carreira', tipo: 'understand' as const, detalhe: t('understandDetail', { count: storyChapters.length }) },
    ].filter(Boolean) as { id: string; tipo: 'listen' | 'watch' | 'read' | 'understand'; detalhe?: string }[]

    const idade = model.age
    // Lugar traduzido (o TMDB manda em inglês). "Cidade" só quando há cidade de fato: com só o país
    // ("South Korea"), a ficha mostrava "Cidade South Korea" (Han Jae-in, 2026-11-20).
    const partesLugar = (localizePlace(acf.birth_place ? String(acf.birth_place) : null, locale as Locale) ?? '').split(',').map(p => p.trim()).filter(Boolean)
    const lugarCurto = partesLugar[0] ?? ''
    const cidade = partesLugar.length > 1 ? partesLugar[0] : ''
    const fatos: [string, string][] = ([
        acf.birth_date ? [t('born'), formatDate(acf.birth_date, intlLocale(locale))] : null,
        cidade ? [t('city'), cidade] : null,
        acf.debut_date ? [t('debutLabel'), String(acf.debut_date).slice(0, 4)] : null,
        nomeAgencia ? [t('agencyLabel'), nomeAgencia] : null,
        nomeGrupo ? [t('groupFact'), nomeGrupo] : null,
    ].filter(Boolean)) as [string, string][]

    const membros = relatedArtists.filter(r => r.id !== artist.id)
    // Mapa de conexões: grupo + integrantes (anel de dentro) e obras com elenco confirmado (anel de fora).
    const nosMapa: NoMapa[] = [
        ...(grupo ? [{ href: `/groups/${grupo.slug}`, label: nomeGrupo ?? '', img: getWPImage(grupo._embedded, grupo.featured_image_url)?.src ?? null, tipo: 'grupo' as const }] : []),
        ...(grupo ? membros.slice(0, 5) : membros.slice(0, 3)).map(r => ({
            href: `/artists/${r.slug}`, label: stripHtml(r.title?.rendered ?? ''), img: getWPImage(r._embedded, r.featured_image_url)?.src ?? null, tipo: 'artista' as const,
        })),
        ...destaques.map(d => ({ href: `/productions/${d.p.slug}`, label: tituloDe(d.p), img: d.img?.src ?? null, tipo: 'obra' as const })),
    ]
    const temMapa = nosMapa.length >= 4
    // O botão de destaque segue a atividade principal (1º papel cadastrado): ator leva às obras, não à música.
    const atorPrincipal = abrePelasObras(acf.roles, groups.length > 0, lancamentosDe(discography))
    const obrasPrimeiro = productions.length > 0 && (atorPrincipal || !temMusica)
    const papelAtual = [...roleLabels.slice(0, 3), ...(nomeGrupo ? [nomeGrupo] : [])].join(' · ')

    // Cantor com carreira solo de verdade: lançamentos, momentos e prêmios numa linha do tempo só.
    const lancamentos = lancamentosDe(discography)
    const emMusica = temCarreiraEmMusica(lancamentos)

    const momentos = storyChapters.flatMap(c => {
        const ano = anosDoPeriodo(c.period)[0]
        return ano ? [{ ano, titulo: c.title, fala: c.quote_text || undefined, quem: c.quote_author || undefined }] : []
    })
    const premiosPorAno = awards.flatMap(a => {
        const ano = parseInt(String(a.year))
        return ano ? [{ ano, categoria: a.category, obra: a.title || undefined, evento: a.event || undefined }] : []
    })

    const blocoPremios = (
        <>
            <PremiosSelos awards={awards} kicker={t('marcoTipoPremio')} title={titulos.awards} labels={{ won: t('premioVencedor'), nominated: t('premioIndicado') }} preencher={lojaPremios} />
        </>
    )

    const blocoCarreira = (
        <>
            {/* Carreira em fases (a linha do tempo completa fica recolhida logo abaixo) */}
            {fases.length > 0 && (
                <section id="carreira" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]">
                    <div className={COL}>
                        <p className={`${KICKER} text-muted`}>{t('phasesKicker')}</p>
                        <h2 className={`mt-2 ${H2}`}>{t('phasesTitle', { count: fases.length })}</h2>
                        <ol className="mt-8 grid border-t-2 md:grid-cols-3" style={{ borderColor: accent }}>
                            {fases.map((f, i) => (
                                <li key={`${i}-${f.periodo}`} className="pb-2 pr-6 pt-[22px]">
                                    <span className="font-mono text-[12px]" style={{ color: accent }}>{f.periodo}</span>
                                    <span className={`mt-1.5 block ${SERIF} text-[24px] font-bold leading-tight`}>{f.titulo}</span>
                                    <span className="mt-2 line-clamp-3 block text-[14px] leading-[1.55] text-muted">{f.texto}</span>
                                    <a href="#carreira-completa" className="mt-3 inline-block text-[13px]">→ {t('readChapter').replace(' →', '')}</a>
                                </li>
                            ))}
                        </ol>
                        <details id="carreira-completa" className="mt-6 scroll-mt-28">
                            <summary className={`${BOTAO} list-none cursor-pointer`} style={{ borderColor: accent, color: accent }}>{t('timelineFull')}</summary>
                            <div className="mt-2">
                                <ArtistCarreira id="capitulos" eyebrow={titulos.dossier} titulo={titulos.story} tituloPremios={titulos.awards} capitulos={storyChapters} metricas={keyMetrics} premios={[]} accent={accent} />
                            </div>
                        </details>
                    </div>
                </section>
            )}
            {fases.length === 0 && awards.length > 0 && (
                <Sec id="carreira" kicker={t('phasesKicker')} title={t('awardsAndFacts')}>
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {awards.map((a, i) => (
                            <li key={i} className="border border-border p-4">
                                <span className={`${KICKER} text-[10px] text-muted`}>{a.year}</span>
                                <span className="mt-1.5 block font-bold">{a.category}{a.title ? ` · ${a.title}` : ''}</span>
                                {a.event && <span className="mt-1 block text-[12px] text-muted">{a.event}</span>}
                            </li>
                        ))}
                    </ul>
                </Sec>
            )}
        </>
    )

    const blocoMusica = (
        <>
            {/* Música: player e Spotify lado a lado, discografia abaixo */}
            {emMusica && (
                <section id="musica" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]">
                    <div className={COL}>
                        <EmMusica
                            titulo={tc('emMusica.titulo', { name })}
                            lancamentos={lancamentos}
                            accent={accent}
                            momentos={momentos}
                            premios={premiosPorAno}
                            clipes={videos.length > 0 && <GroupMVPlayer videos={videos} accent={accent} />}
                            rodape={spotify && <GroupSpotifyEmbed spotifyUrl={spotify} name={name} accent={accent} />}
                        />
                    </div>
                </section>
            )}
            {temMusica && !emMusica && (
                <section id="musica" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]">
                    <div className={`${COL} space-y-10`}>
                        {(videos.length > 0 || spotify) && (
                            <div className={`grid gap-8 ${videos.length > 0 && spotify ? 'lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-6' : ''}`}>
                                {videos.length > 0 && <GroupMVPlayer videos={videos} accent={accent} />}
                                {spotify && <GroupSpotifyEmbed spotifyUrl={spotify} name={name} accent={accent} />}
                            </div>
                        )}
                        {discography.length > 0 && <GroupDiscography albums={discography} accent={accent} />}
                    </div>
                </section>
            )}
            {!semAnuncio && temMusica && <Anuncio placement="artist_apos_musica" />}
        </>
    )

    // Quem vive de atuação ganha "na tela" (linha do tempo + filmografia numa seção só); a faixa de marcos
    // e a tabela repetiam as mesmas obras.
    const obrasDaTela = obrasNaTela(productions)
    const naTela = temCarreiraNaTela(obrasDaTela)
    // As duas seções convivem (idol que atua, atriz que canta); o papel principal só decide qual abre.
    const abreNaTela = atorPrincipal && naTela
    const abreEmMusica = !atorPrincipal && emMusica
    const grafias = naTela || linhaUnica ? grafiasAlternativas(name) : []

    // Grupo, solo e tela num eixo só: toma o lugar das seções de música, obras e carreira.
    const blocoLinhaUnica = linhaUnica && (
        <>
            <section id="carreira" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]">
                <div className={COL}>
                    {/* Âncoras antigas continuam levando a algum lugar. */}
                    <span id="obras" className="block scroll-mt-28" />
                    {videos.length === 0 && <span id="musica" className="block scroll-mt-28" />}
                    <LinhaUnica
                        titulo={tc('linha.titulo', { name })}
                        nome={name}
                        anoDeNascimento={anoDe4(acf.birth_date)}
                        itens={itensDaLinha(lancamentos, obrasDaTela, lancamentosDe(discografiaDoGrupo), nomeGrupo ?? '')}
                        grupo={nomeGrupo ?? ''}
                        estreiaDoGrupo={anoDe4(grupo?.acf?.debut_date)}
                        momentos={momentos}
                        premios={premiosPorAno}
                        accent={accent}
                        alternativas={grafias.length > 0 ? tc('filmography.alsoSpelled', { names: grafias.join(', ') }) : undefined}
                        clipes={videos.length > 0 && <GroupMVPlayer videos={videos} accent={accent} />}
                        rodape={spotify && <GroupSpotifyEmbed spotifyUrl={spotify} name={name} accent={accent} />}
                    />
                    {storyChapters.length > 0 && (
                        <details id="carreira-completa" className="mt-6 scroll-mt-28">
                            <summary className={`${BOTAO} list-none cursor-pointer`} style={{ borderColor: accent, color: accent }}>{t('timelineFull')}</summary>
                            <div className="mt-2">
                                <ArtistCarreira id="capitulos" eyebrow={titulos.dossier} titulo={titulos.story} tituloPremios={titulos.awards} capitulos={storyChapters} metricas={keyMetrics} premios={[]} accent={accent} />
                            </div>
                        </details>
                    )}
                </div>
            </section>
            {!semAnuncio && <Anuncio placement="artist_apos_obras" />}
        </>
    )

    const blocoObras = naTela ? (
        <section id="obras" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]">
            <div className={COL}>
                <NaTela obras={obrasDaTela} accent={accent} kicker={t('marcosKicker')} titulo={tc('filmography.titleNamed', { name })}
                    alternativas={grafias.length > 0 ? tc('filmography.alsoSpelled', { names: grafias.join(', ') }) : undefined} />
            </div>
        </section>
    ) : (
        <>
            {/* Obras: as três de maior nota e o caminho para a lista inteira */}
            {productions.length > 0 && (
                <Sec id="obras" kicker={t('worksKicker')} title={t('worksTitle')}>
                    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                        {destaques.map(({ p, img }, i) => (
                            <li key={p.id}>
                                <Link href={`/productions/${p.slug}`} className="group relative flex h-[260px] flex-col justify-end overflow-hidden border border-border p-4 sm:h-[300px] sm:p-[18px]">
                                    <Image src={img!.src} alt={img!.alt || tituloDe(p)} fill sizes="(min-width: 1024px) 25vw, 50vw" className="-z-20 object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
                                    <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/40 to-transparent" />
                                    <span aria-hidden className="absolute right-2.5 -top-1.5 text-[88px] font-extrabold leading-none text-white/15 sm:text-[120px]">{String(i + 1).padStart(2, '0')}</span>
                                    <span className={`${KICKER} block text-[10px] sm:text-[11px]`} style={{ color: accent }}>{[anoDe(p) || null].filter(Boolean).join(' · ')}</span>
                                    <span className={`mt-1.5 block ${SERIF} text-[19px] font-bold leading-[1.1] text-white sm:text-[22px]`}>{tituloDe(p)}</span>
                                    <span className="mt-2 block text-[12px] text-white/80">{t('watch')}</span>
                                </Link>
                            </li>
                        ))}
                        <li>
                            <a href="#obras-completas" className="relative flex h-[260px] flex-col justify-end overflow-hidden border border-border bg-linear-to-br from-[#241a33] to-[#15101a] p-4 sm:h-[300px] sm:p-[18px]">
                                <span aria-hidden className="absolute right-2.5 -top-1.5 text-[88px] font-extrabold leading-none text-white/10 sm:text-[120px]">→</span>
                                <span className={`${KICKER} block text-[10px] sm:text-[11px]`} style={{ color: accent }}>{t('workListKicker')}</span>
                                <span className={`mt-1.5 block ${SERIF} text-[19px] font-bold leading-[1.1] sm:text-[22px]`}>{t('seeFilmography', { count: productions.length })}</span>
                            </a>
                        </li>
                    </ul>
                    <details id="obras-completas" className="mt-6 scroll-mt-28">
                        <summary className={`${BOTAO} list-none cursor-pointer`} style={{ borderColor: accent, color: accent }}>{t('seeAllWorks')}</summary>
                        <div className="mt-4">{nodes.filmografia}</div>
                    </details>
                </Sec>
            )}
        </>
    )

    const blocoMapa = (
        <>
            {/* Mapa de conexões logo após a visão geral: converte ~21% de quem o vê, mas na 7ª seção só ~11% dos visitantes chegavam a ele (Umami, 30d, 2026-10). */}
            {temMapa && (
                <Sec id="mapa" kicker={t('mapKicker')} title={t('mapTitle', { name })}>
                    <MapaConexoes centro={{ label: name, img: image?.src ?? null, href: `/artists/${artist.slug}`, tipo: 'artist' }} nos={nosMapa} accent={accent} ariaLabel={t('mapAria', { name })} textos={{ voltar: t('mapBack'), abrir: t('mapOpen', { name: '{name}' }) }} />
                    <p className="mx-auto mt-4 max-w-[560px] text-center text-[13px] text-muted">{t('mapHint')}</p>
                </Sec>
            )}
        </>
    )

    const blocoUniverso = (
        <>
            {/* Universo: integrantes do grupo (quando há grupo) ou colegas do mesmo catálogo */}
            {temUniverso && (
                <Sec id="universo" kicker={t('universeKicker')} title={grupo ? t('insideGroup', { group: nomeGrupo ?? '' }) : t('alsoTitle')}>
                    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                        {membros.slice(0, grupo ? 11 : 3).map(r => {
                            const foto = getWPImage(r._embedded, r.featured_image_url)
                            const nome = stripHtml(r.title?.rendered ?? '')
                            return (
                                <li key={r.id}>
                                    <Link href={`/artists/${r.slug}`} className="flex items-center gap-4 border border-border bg-surface p-4 hover:border-accent/60 sm:p-[18px]">
                                        <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full text-[26px] font-bold" style={{ background: `linear-gradient(135deg, ${accent}, #5a2a6a)` }}>
                                            {foto ? <Image src={foto.src} alt="" fill sizes="64px" className="object-cover object-top" /> : nome.charAt(0)}
                                        </span>
                                        <span><span className="block text-[16px] font-bold">{nome}</span><span className="mt-1 block text-[13px] text-muted">{t('seeProfile')}</span></span>
                                    </Link>
                                </li>
                            )
                        })}
                        {grupo && (
                            <li>
                                <Link href={`/groups/${grupo.slug}`} className="flex items-center gap-4 border p-4 hover:opacity-90 sm:p-[18px]" style={{ borderColor: accent }}>
                                    <span aria-hidden className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-[26px] font-bold text-[#0d0b0f]" style={{ background: accent }}>{(nomeGrupo ?? '').charAt(0)}</span>
                                    <span><span className="block text-[16px] font-bold">{nomeGrupo}</span><span className="mt-1 block text-[13px]" style={{ color: accent }}>{t('groupPage')}</span></span>
                                </Link>
                            </li>
                        )}
                    </ul>
                    {grupo && <Link href={`/groups/${grupo.slug}`} className={`${BOTAO} list-none`} style={{ borderColor: accent, color: accent }}>{t('exploreUniverse', { group: nomeGrupo ?? '' })}</Link>}
                </Sec>
            )}
            {!semAnuncio && temUniverso && <Anuncio placement="artist_apos_universo" />}
        </>
    )

    const blocoLer = (
        <>
            {/* Leitura */}
            {temLer && (
                <Sec id="ler" kicker={t('readKicker')} title={t('readTitle')}>
                    <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
                        {relatedPosts.slice(0, 3).map(p => {
                            const capa = getWPImage(p._embedded, p.featured_image_url)
                            return (
                                <li key={p.id}>
                                    <Link href={`/blog/${p.slug}`} className="group block h-full overflow-hidden border border-border bg-surface hover:border-accent/60">
                                        <span className="relative block aspect-[16/9] overflow-hidden bg-background">
                                            {capa && <Image src={capa.src} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />}
                                        </span>
                                        <span className="block p-5">
                                            <span className="block text-[16px] font-bold leading-snug">{stripHtml(p.title?.rendered ?? '')}</span>
                                            <span className="mt-1.5 block text-[13px] text-muted">{t('article')}</span>
                                        </span>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                    <Link href={`/blog?search=${encodeURIComponent(name)}`} className={`${BOTAO} list-none`} style={{ borderColor: accent, color: accent }}>{t('seeAllArticles')}</Link>
                </Sec>
            )}
        </>
    )

    return (
        <>
            {/* Topo */}
            <header className="relative isolate overflow-hidden">
                {/* sizes cap em 1440px (o header não tem largura própria; herda do <main>,
                    que tem max-w-[1440px]) e quality bem baixa: blur-[40px] apaga qualquer
                    detalhe que uma quality maior preservaria, então é puro desperdício de
                    bytes — mesmo raciocínio aplicado ao hero de produção. */}
                {image && <Image src={image.src} alt="" fill fetchPriority="low" quality={20} sizes="(min-width: 1440px) 1440px, 100vw" aria-hidden className="-z-20 scale-125 object-cover object-[center_20%] opacity-40 blur-[40px] saturate-[1.3]" />}
                <div aria-hidden className="absolute inset-0 -z-10" style={{ background: 'radial-gradient(60% 80% at 20% 30%, color-mix(in srgb, var(--color-accent) 30%, transparent), transparent 70%), linear-gradient(to bottom, transparent, var(--color-bg) 96%)' }} />
                <div className={`${COL} grid grid-cols-[132px_minmax(0,1fr)] items-end gap-x-4 gap-y-4 py-8 max-sm:!grid-cols-1 max-sm:gap-y-0 max-sm:pt-0 sm:grid-cols-[300px_minmax(0,1fr)] sm:gap-x-12 sm:py-10 xl:grid-cols-[300px_minmax(0,1fr)_300px]`}>
                    {image ? (
                        <Image src={image.src} alt={image.alt || name} width={300} height={400} priority sizes="(min-width: 640px) 300px, 132px"
                            className="aspect-[3/4] w-full object-cover max-sm:-mx-4 max-sm:aspect-square max-sm:w-[calc(100%+2rem)] max-sm:max-w-none max-sm:object-top max-sm:!shadow-none sm:row-span-2" style={{ boxShadow: `10px 10px 0 ${accent}, 0 30px 80px rgba(0,0,0,.7)` }} />
                    ) : (
                        <div className={`flex aspect-[3/4] w-full items-center justify-center border border-border bg-surface text-center text-muted sm:row-span-2 ${KICKER}`}>{t('noPhoto')}</div>
                    )}
                    <div className="min-w-0 self-end max-sm:relative max-sm:-mx-4 max-sm:-mt-28 max-sm:bg-linear-to-t max-sm:from-black/90 max-sm:via-black/55 max-sm:to-transparent max-sm:px-4 max-sm:pb-3 max-sm:pt-12 max-sm:text-white sm:self-auto">
                        <p className={`${KICKER} text-muted max-sm:text-white/80`}>{papelAtual}</p>
                        <h1 className={`mt-2 ${SERIF} text-[40px] font-bold leading-[.96] sm:text-[88px]`}>{name}<span style={{ color: accent }}>.</span></h1>
                    </div>
                    <div className="col-span-2 max-sm:col-span-1 sm:col-span-1 sm:self-start xl:col-start-2">
                        {careerStatement && <p className={`${SERIF} max-w-[760px] max-sm:hidden text-[20px] leading-[1.2] sm:text-[28px]`}>{careerStatement}</p>}
                        <p className="flex flex-wrap gap-x-5 gap-y-1 pt-3 text-[13px] text-foreground-subtle sm:mt-5 sm:gap-x-7 sm:pt-0 sm:text-[15px]">
                            {idade != null && <span><b className="text-foreground">{t('ageYears', { count: idade })}</b>{lugarCurto ? ` · ${lugarCurto}` : ''}</span>}
                            {acf.debut_date && <span>{t('debutLabel')} <b className="text-foreground">{String(acf.debut_date).slice(0, 4)}</b></span>}
                            {nomeGrupo && <span>{t('groupFact')} <b className="text-foreground">{nomeGrupo}</b></span>}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2 max-sm:[&>a]:rounded-full sm:mt-[22px] sm:gap-3">
                            {(() => {
                                const primario = 'touch-target inline-flex h-11 min-w-0 flex-1 items-center justify-center bg-accent px-3 text-[14px] font-extrabold text-[#0d0b0f] hover:opacity-90 sm:h-12 sm:flex-none sm:px-7 sm:text-[15px]'
                                const secundario = 'touch-target inline-flex h-11 min-w-0 flex-1 items-center justify-center border border-border-strong px-3 text-[14px] font-semibold hover:border-accent/60 sm:h-12 sm:flex-none sm:px-6 sm:text-[15px]'
                                const ouvir = (estilo: string) => temMusica && <a href="#musica" className={estilo}>{estilo === primario && <span aria-hidden className="max-sm:hidden">▶&nbsp;</span>}{t('listenNow')}</a>
                                // No celular o rótulo encurta ("Ver obras" -> "Obras"), para os três botões caberem numa linha.
                                const assistir = (estilo: string) => productions.length > 0 && <a href="#obras" className={estilo}><span className="sm:hidden">{t('filmography')}</span><span className="max-sm:hidden">{t('watchWorks')}</span></a>
                                return obrasPrimeiro ? <>{assistir(primario)}{ouvir(secundario)}</> : <>{ouvir(primario)}{assistir(secundario)}</>
                            })()}
                            <ContentStateButton objectId={artist.id} objectType="artist" label={t('follow')} activeLabel={tp('ui.following')} variant="outline" compactMobile />
                        </div>
                        <ChamadaEmMovimento item={especial} />
                        <ChamadasDeEspecial itens={temas} quem={name} />
                        {/* Celular e tablet: o aside "Em destaque" só existe a partir de xl; aqui vai um cartão compacto logo abaixo dos botões. */}
                        {comPoster.length > 1 && (
                            <div data-bloco="ficha-artista-capas" className="mt-5 sm:hidden">
                                <div className="flex items-baseline justify-between">
                                    <h2 className={`${SERIF} text-[20px] font-bold`}>{t('heroWorks')}</h2>
                                    <a href="#obras" className="text-[12px] font-bold text-accent">{t('heroSeeAll')} →</a>
                                </div>
                                <ul className="-mx-4 mt-3 flex gap-2.5 overflow-x-auto px-4 pb-1">
                                    {[...comPoster].sort((a, b) => nota(b.p) - nota(a.p) || anoDe(b.p) - anoDe(a.p)).slice(0, 10).map((x, i) => (
                                        <li key={x.p.id} className="w-[100px] shrink-0">
                                            <Link href={`/productions/${x.p.slug}`} data-posicao={i + 1} className="block">
                                                <span className="relative block aspect-2/3 overflow-hidden rounded-lg bg-surface">
                                                    <Image src={x.img!.src} alt="" fill sizes="100px" className="object-cover" />
                                                </span>
                                                <span className="mt-1.5 block truncate text-[11px] font-bold">{tituloDe(x.p)}</span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {(destaques[0] || awards[0]) && (
                            <div data-bloco="ficha-destaque-compacto" className="mt-5 xl:hidden">
                                {destaques[0] && (
                                    <Link href={`/productions/${destaques[0].p.slug}`} data-posicao={1}
                                        className={`group flex items-center gap-3.5 border-l-[3px] bg-background/50 p-2.5 pr-3 backdrop-blur-sm ${comPoster.length > 1 ? 'max-sm:hidden' : ''}`} style={{ borderColor: accent }}>
                                        <Image src={destaques[0].img!.src} alt="" width={48} height={68} sizes="48px" className="h-[68px] w-12 shrink-0 object-cover" style={{ boxShadow: `3px 3px 0 ${accent}` }} />
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">
                                                <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />{t('heroTopWork')}
                                            </span>
                                            <span className={`mt-1 line-clamp-2 block ${SERIF} text-[17px] font-bold italic leading-[1.1]`}>{tituloDe(destaques[0].p)}</span>
                                            {anoDe(destaques[0].p) > 0 && <span className="mt-0.5 block font-mono text-[11px] text-muted">{anoDe(destaques[0].p)}</span>}
                                        </span>
                                        <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[14px] font-black text-[#0d0b0f]" style={{ background: accent }}>→</span>
                                    </Link>
                                )}
                                {awards[0] && (
                                    <p className="mt-2 flex items-start gap-2 px-2.5 py-2 text-[12px] leading-snug" style={{ background: 'color-mix(in srgb, #f5b301 14%, transparent)', boxShadow: 'inset 3px 0 0 #f5b301' }}>
                                        <span aria-hidden className="leading-none">🏆</span>
                                        <span className="min-w-0 text-foreground"><span className="font-semibold">{[awards[0].title, awards[0].category].filter(Boolean).join(' · ')}</span>{awards[0].year ? ` (${awards[0].year})` : ''}</span>
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                    {/* Em telas largas a metade direita ficava vazia: obra de maior nota e prêmio mais recente, o que a pessoa procura primeiro. */}
                    {(destaques[0] || awards[0]) && (
                        <aside aria-label={t('heroHighlights')} data-bloco="ficha-destaque" className="hidden self-end border-l-[3px] bg-background/40 p-5 backdrop-blur-sm xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:flex xl:flex-col xl:gap-5" style={{ borderColor: accent }}>
                            <p className={`${KICKER} text-muted`}>{t('heroHighlights')}</p>
                            {destaques[0] && (
                                <Link href={`/productions/${destaques[0].p.slug}`} className="group flex items-center gap-5">
                                    <Image src={destaques[0].img!.src} alt="" width={72} height={104} sizes="72px" className="h-[104px] w-[72px] shrink-0 object-cover transition-transform duration-300 group-hover:-translate-y-0.5" style={{ boxShadow: `5px 5px 0 ${accent}, 0 14px 30px rgba(0,0,0,.5)` }} />
                                    <span className="min-w-0">
                                        <span className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">
                                            <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />{t('heroTopWork')}
                                        </span>
                                        <span className={`mt-1.5 block ${SERIF} text-[22px] font-bold italic leading-[1.08] group-hover:underline`}>{tituloDe(destaques[0].p)}</span>
                                        {anoDe(destaques[0].p) > 0 && <span className="mt-1.5 block font-mono text-[12px] text-muted">{anoDe(destaques[0].p)}</span>}
                                    </span>
                                </Link>
                            )}
                            {awards[0] && (
                                <div className="flex items-start gap-3 p-3" style={{ background: 'color-mix(in srgb, #f5b301 14%, transparent)', boxShadow: 'inset 3px 0 0 #f5b301' }}>
                                    <span aria-hidden className="text-[18px] leading-none">🏆</span>
                                    <span className="min-w-0">
                                        <span className="block font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">{t('heroAward')}</span>
                                        <span className="mt-1 block text-[14px] font-semibold leading-snug text-foreground">{[awards[0].title, awards[0].category].filter(Boolean).join(' · ')}{awards[0].year ? ` (${awards[0].year})` : ''}</span>
                                    </span>
                                </div>
                            )}
                        </aside>
                    )}
                </div>
                {image?.credit && <p className={`${COL} pb-2 font-mono text-[10px] leading-snug text-muted/70`}>{image.credit}</p>}
            </header>

            {/* Abas */}
            <nav aria-label={t('tabsLabel')} className="border-y border-border bg-background">
                <ul className={`${COL} flex gap-8 overflow-x-auto`}>
                    {abas.map((a, i) => (
                        <li key={a.href} className="shrink-0">
                            <a href={a.href} data-posicao={i + 1} className="flex h-14 items-center border-b-2 text-[14px] font-semibold"
                                style={i === 0 ? { borderColor: accent, color: 'var(--foreground)' } : { borderColor: 'transparent', color: 'var(--muted)' }}>{a.label}{a.quantos ? <span className="ml-2 rounded-full bg-surface px-1.5 py-0.5 text-[11px] font-black tabular-nums text-muted">{a.quantos}</span> : null}</a>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Atalhos por intenção */}
            <ArtistAtalhos destinos={atalhos} accent={accent} />

            {/* Primeiro anúncio logo depois do topo, para aparecer na primeira rolagem (dono, 2026-12-04).
                Fica fora do topo: nada entre o nome e os botões. Também deixa o mapa colado na visão geral. */}
            {!semAnuncio && <Anuncio placement="artist_topo" />}

            {/* Visão geral */}
            <section id="visao" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]">
                <div className={COL}>
                    <p className={`${KICKER} text-muted`}>{t('overviewKicker')}</p>
                    <h2 className={`mt-2 ${H2}`}>{tp('ui.whoIs', { name })}</h2>
                    <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
                        <div className="artist-bio min-w-0">
                            <div className="profile-prose prose prose-lg max-w-none prose-a:text-accent prose-a:no-underline dark:prose-invert" dangerouslySetInnerHTML={{ __html: highlightProse(contentBefore, name) }} />
                            {contentAfter && (
                                <CollapsibleProse label={tp('ui.bio.continueReading')}>
                                    <div className="profile-prose prose prose-lg max-w-none prose-a:text-accent dark:prose-invert" dangerouslySetInnerHTML={{ __html: highlightProse(contentAfter, name) }} />
                                </CollapsibleProse>
                            )}
                            {secaoCalculada && secaoTemConteudo(secaoCalculada) && <SecaoNoHallyuhub secao={secaoCalculada} nome={name} />}
                        </div>
                        <div className="flex min-w-0 flex-col gap-8 self-start">
                            {fatos.length > 0 && (
                                <dl className="border-l-[3px] pl-5 text-[14px] leading-8 text-foreground-subtle" style={{ borderColor: accent }}>
                                    {fatos.map(([k, v]) => (
                                        <div key={k}><dt className="inline font-bold text-foreground">{k} </dt><dd className="inline">{v}</dd></div>
                                    ))}
                                </dl>
                            )}
                            {/* A coluna fica vazia abaixo da ficha rápida em tela larga; o celular já tem a faixa de loja. */}
                            {lojaLateral && <div className="hidden flex-col gap-4 lg:flex">{lojaLateral}</div>}
                        </div>
                    </div>
                </div>
            </section>

            {!linhaUnica && !abreNaTela && !abreEmMusica && blocoMapa}

            {quiz}

            {temMarcos && !naTela && !emMusica && !linhaUnica && (
                <section id="marcos" data-bloco="ficha-linha-do-tempo" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]">
                    <div className={COL}>
                        <p className={`${KICKER} text-muted`}>{t('marcosKicker')}</p>
                        <h2 className={`mt-2 ${H2}`}>{t('marcosTitle', { name })}</h2>
                        <ul className="mt-5 flex flex-wrap gap-2">
                            {[
                                anosMarcos > 0 && t('marcosStatAnos', { count: anosMarcos }),
                                nObras > 0 && t('marcosStatObras', { count: nObras }),
                                nPremios > 0 && t('marcosStatPremios', { count: nPremios }),
                            ].filter(Boolean).map(txt => (
                                <li key={String(txt)} className="border border-border px-3 py-1.5 font-mono text-[12px] font-bold" style={{ color: accent }}>{txt}</li>
                            ))}
                        </ul>
                        <div className="mt-8">
                            <MarcosFaixa
                                marcos={marcos}
                                accent={accent}
                                ariaLabel={t('marcosAria', { name })}
                                tipos={{ estreia: t('marcoTipoEstreia'), fase: t('marcoTipoFase'), obra: t('marcoTipoObra'), premio: t('marcoTipoPremio') }}
                            />
                        </div>
                    </div>
                </section>
            )}

            {/* Mesma ordem das abas (lib/artists/abas.ts). Ator com "na tela": obras logo após a visão geral. */}
            {linhaUnica ? (
                <>
                    {blocoLinhaUnica}{blocoPremios}
                    {lojaMeio && <div className="page-wrap my-8">{lojaMeio}</div>}
                    {blocoLer}{blocoMapa}{blocoUniverso}
                </>
            ) : abreNaTela ? (
                <>
                    {blocoObras}
                    {!semAnuncio && <Anuncio placement="artist_apos_obras" />}
                    {blocoPremios}{blocoCarreira}
                    {lojaMeio && <div className="page-wrap my-8">{lojaMeio}</div>}
                    {blocoLer}{blocoMapa}{blocoUniverso}{blocoMusica}
                </>
            ) : abreEmMusica ? (
                <>
                    {blocoMusica}{blocoObras}{blocoPremios}{blocoCarreira}
                    {lojaMeio && <div className="page-wrap my-8">{lojaMeio}</div>}
                    {blocoLer}{blocoMapa}{blocoUniverso}
                </>
            ) : (
                <>
                    {atorPrincipalDaFicha
                        ? <>{blocoObras}{blocoPremios}{blocoCarreira}{blocoMusica}</>
                        : <>{blocoMusica}{blocoObras}{blocoPremios}{blocoCarreira}</>}
                    {lojaMeio && <div className="page-wrap my-8">{lojaMeio}</div>}
                    {blocoUniverso}{blocoLer}
                </>
            )}

            {nodes.faq}

            {/* Tudo o que a proposta não mostra, recolhido e no HTML */}
            {resto.length > 0 && (
                <section className="border-t border-border py-8">
                    <div className={COL}>
                        <details>
                            <summary className="touch-target inline-flex h-11 cursor-pointer list-none items-center border px-5 text-[14px] font-bold" style={{ borderColor: accent, color: accent }}>{t('completeSheet')}</summary>
                            <div className="mt-6">{resto}</div>
                        </details>
                    </div>
                </section>
            )}
        </>
    )
}
