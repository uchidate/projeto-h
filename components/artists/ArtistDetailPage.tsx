import { abasDoArtista } from '@/lib/artists/abas'
import { abrePelasObras, lancamentosDe } from '@/lib/artists/emMusica'
import { temLinhaUnica } from '@/lib/artists/linhaUnica'
import { obrasNaTela } from '@/lib/artists/naTela'
import { nomesDasAbas } from '@/lib/artists/nomes-das-abas'
import Link from '@/components/i18n/LocalizedLink'
import { useLocale, useTranslations } from 'next-intl'
import { href } from '@/lib/i18n/routes'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'
import type { WPArtist, WPProduction, WPGroup, WPPost, WPAgency } from '@/lib/wordpress/types'
import type { ArchiveHub } from '@/lib/guias/types'
import { getWPImage, stripHtml, formatDate } from '@/lib/utils'
import { alturaSchema, generoSchema, juntarSameAs, urlWikipedia } from '@/lib/seo/entidade'
import { SITE_URL } from '@/lib/constants/site'
import { JsonLd } from '@/components/seo/JsonLd'
import { ScrollToTop } from '@/components/ui/ScrollToTop'
import type { DiscographyAlbum } from '@/components/groups/GroupDiscography'
import { toIsoDateString } from '@/lib/utils'
import { intlLocale } from '@/lib/i18n/format'
import { localizePlace, placeWithPreposition } from '@/lib/i18n/place'
import { firstSentence } from '@/lib/seo/firstSentence'
import { alternateNames, performerIn } from '@/lib/seo/person'
import { QuizWidget } from '@/components/ui/QuizWidget'
import { QuizFacts } from '@/components/ui/QuizFacts'
import { buildArtistProfileModel } from '@/lib/profiles/artistProfile'
import { ArtistFichaC } from '@/components/artists/ArtistFichaC'
import type { ItemDoIndice } from '@/lib/movimento/paginas'
import { ReadingBarDoArtista } from '@/components/artists/lista/ReadingBarDoArtista'
import { ListaProxima, type IdiomasDaPagina } from '@/components/artists/lista/ListaNavegacao'
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher'
import { RegistrarVisita } from '@/components/artists/lista/RegistrarVisita'
import { ArtistColophon } from '@/components/artists/ArtistColophon'
import { ArtistNextRead } from '@/components/artists/ArtistNextRead'
import type { EntityFAQItem } from '@/components/seo/EntityFAQ'
import { renderProfileEntries, isInterstitial, CHAVE_DE_ANUNCIO, type ProfileEntry } from '@/components/profiles/ProfileSection'
import { fichaMagra } from '@/lib/artists/fichaMagra'
import { buildArtistProfileEntries } from '@/components/profiles/ArtistProfileBlocks'
import { ProfileProseStyles } from '@/components/profiles/ProfileProseStyles'
import { LojaDestaque } from '@/components/ui/LojaDestaque'
import { CompreEnMexico } from '@/components/ui/CompreEnMexico'
import { LojaLateral } from '@/components/ui/LojaLateral'
import { LojaDeslizante } from '@/components/ui/LojaDeslizante'
import { repartirSemRepetir } from '@/lib/wordpress/store-pagina'
import { LojaEmLinha } from '@/components/ui/LojaEmLinha'
import { AmazonForaDoBrasil } from '@/components/amazon/AmazonForaDoBrasil'
import { ShopRelatedSection } from '@/components/ui/ShopRelatedSection'
import type { StoreProduct } from '@/lib/wordpress/store'
import type { MencaoAcervo } from '@/lib/wordpress/mentions'
import { MencionadoAcervo } from '@/components/companies/MencionadoAcervo'

interface Props {
    artist: WPArtist
    productions?: WPProduction[]
    groups?: WPGroup[]
    relatedPosts?: WPPost[]
    agency?: WPAgency
    relatedArtists?: WPArtist[]
    connectionGroup?: WPGroup
    discography?: DiscographyAlbum[]
    discografiaDoGrupo?: DiscographyAlbum[]
    relatedHubs?: ArchiveHub[]
    categoryMap?: Record<number, { name: string; slug: string }>
    shopProducts?: StoreProduct[]
    groupShopProducts?: StoreProduct[]
    /** true quando shopProducts na verdade é a vitrine geral (nem artista nem grupo tinham produto próprio ainda). */
    shopFallback?: boolean
    /** Tipo da reserva: muda o título (merch de K-pop para ídolo, mistura para ator). */
    shopFallbackTipo?: 'drama' | 'merch'
    /** Empresas que o acervo já associa a este artista (ex.: garoto-propaganda de uma marca). */
    companyMentions?: MencaoAcervo[]
    /** Versões em outros idiomas: entram na barra da lista, na mesma linha, no desktop. */
    idiomas?: IdiomasDaPagina
    /** Página em movimento deste artista, se houver. */
    especial?: ItemDoIndice | null
    temas?: ItemDoIndice[]
}


export function ArtistDetailPage({
    artist,
    productions = [],
    groups = [],
    relatedPosts = [],
    agency,
    relatedArtists = [],
    connectionGroup,
    discography = [],
    discografiaDoGrupo = [],
    relatedHubs = [],
    categoryMap,
    shopProducts = [],
    groupShopProducts = [],
    shopFallback = false,
    shopFallbackTipo = 'merch',
    companyMentions = [],
    idiomas,
    especial,
    temas,
}: Props) {
    const t = useTranslations('profile')
    const tEntity = useTranslations('entity')
    const locale = useLocale()
    const tC = useTranslations('profile.artistC')
    const model = buildArtistProfileModel(artist, undefined, locale)
    const {
        name, acf, age, roleLabels, socialEntries, accent,
        storyChapters, hasStoryChapters,
    } = model
    const image = getWPImage(artist._embedded, artist.featured_image_url)
    const artistUrl = `${SITE_URL}${href('artist', { slug: artist.slug }, locale)}`

    // Os relacionados vêm dos integrantes do grupo quando há grupo (ArtistRoute); sem grupo são de outro critério.
    const grupoDeReferencia = groups.find(g => g.acf?.active !== false) ?? groups[0]
    const conexoes = grupoDeReferencia
        ? relatedArtists.filter(r => r.id !== artist.id).map(r => ({
            slug: r.slug,
            nome: stripHtml(r.title.rendered),
            foto: getWPImage(r._embedded, r.featured_image_url)?.src ?? null,
            texto: tEntity('suggestions.fromGroup', { grupo: stripHtml(grupoDeReferencia.title.rendered) }),
        }))
        : []
    const primaryGroupName = groups.length > 0 ? stripHtml(groups[0].title.rendered) : null
    const agencyName = agency ? stripHtml(agency.title.rendered) : null
    const latestChapter = hasStoryChapters ? storyChapters[storyChapters.length - 1] : null
    const birthPlace = localizePlace(acf.birth_place, locale)
    const bioLead = firstSentence(stripHtml(artist.content.rendered))
    const faqItems = [
        {
            // A primeira frase da bio responde "quem é" de verdade. O texto
            // genérico ("aparece no site em um perfil...") virava a resposta
            // do FAQPage no JSON-LD e não respondia nada.
            question: t('artist.faq.whoQ', { name }),
            answer: bioLead || t('artist.faq.whoA', {
                name,
                extra: (roleLabels.length > 0 ? t('artist.faq.whoARoles', { roles: roleLabels.join(', ') }) : '')
                    + (primaryGroupName ? t('artist.faq.whoAGroup', { group: primaryGroupName }) : ''),
            }),
        },
        // Pergunta que as buscas fazem ("fulana nasceu onde", "é de qual país"),
        // no lugar de "Quais recordes...", cuja resposta era a métrica crua.
        birthPlace
            ? {
                question: t('artist.faq.birthPlaceQ', { name }),
                answer: t('artist.faq.birthPlaceA', { name, place: placeWithPreposition(birthPlace, locale) }),
            }
            : null,
        latestChapter
            ? {
                question: t('artist.faq.latestQ', { name }),
                answer: t('artist.faq.latestA', { period: latestChapter.period, title: latestChapter.title, description: latestChapter.description }),
            }
            : null,
        acf.birth_date
            ? {
                question: t('artist.faq.birthQ', { name }),
                answer: acf.death_date
                    ? t('artist.faq.birthDeathA', {
                        name,
                        birth: formatDate(acf.birth_date, intlLocale(locale)),
                        death: formatDate(acf.death_date, intlLocale(locale)),
                        age: age != null ? t('artist.faq.ageAtDeath', { age }) : '',
                    })
                    : t('artist.faq.birthA', {
                        name,
                        birth: formatDate(acf.birth_date, intlLocale(locale)),
                        age: age != null ? t('artist.faq.ageNow', { age }) : '',
                    }),
            }
            : null,
        primaryGroupName
            ? {
                question: t('artist.faq.groupQ', { name }),
                answer: t('artist.faq.groupA', { name, groups: groups.map(group => stripHtml(group.title.rendered)).join(', ') }),
            }
            : null,
        agencyName
            ? {
                question: t('artist.faq.agencyQ', { name }),
                answer: t('artist.faq.agencyA', { name, agency: agencyName }),
            }
            : null,
        productions.length > 0
            ? {
                question: t('artist.faq.filmographyQ', { name }),
                answer: t('artist.faq.filmographyA', { name, count: productions.length }),
            }
            : null,
    ].filter(Boolean).slice(0, 6) as EntityFAQItem[]

    // Ficha "C" (venceu o teste A/B em 2026-09-27): reordena a ficha em seis grupos (visão,
    // carreira, música, obras, universo, ler), põe atalhos por intenção no topo, troca as
    // âncoras por seis abas e limita a três anúncios. O texto indexável é o mesmo.
    const magra = fichaMagra({
        hasStoryChapters, hasAnalysis: !!model.editorialAnalysis, productions: productions.length,
        bioChars: stripHtml(artist.content.rendered).length,
    })
    let entries: ProfileEntry[] = buildArtistProfileEntries({
        model, productions, groups, discography, relatedArtists, relatedPosts,
        agency, connectionGroup, faqItems, categoryMap, portrait: image, t,
        semAnuncio: magra,
    })
    // Ficha magra não carrega anúncio (risco de "conteúdo de baixo valor").
    if (magra) entries = entries.filter(e => !(isInterstitial(e) && CHAVE_DE_ANUNCIO.test(e.key)))
    const { nodes: sectionNodes } = renderProfileEntries(entries, { parentProvidesRail: true, medir: { prefixo: 'ficha-artista', ids: ['filmografia', 'grupos', 'relacionados', 'artigos'] } })
    // Ficha C: blocos originais por id. Os que a ficha C desenha por conta própria não repetem; o resto fica recolhido.
    const nodesC: Record<string, React.ReactNode> = {}
    const restoC: React.ReactNode[] = []
    const JA_DESENHADOS = new Set(['biografia', 'trajetoria', 'recordes', 'premios', 'filmografia', 'faq', 'musica', 'grupos', 'relacionados'])
    entries.forEach((e, i) => {
        if (isInterstitial(e) || !e.present) return
        if (['filmografia', 'faq', 'grupos'].includes(e.id)) nodesC[e.id] = sectionNodes[i]
        if (!JA_DESENHADOS.has(e.id)) restoC.push(sectionNodes[i])
    })
    const nav = entries.find(e => !isInterstitial(e) && e.id === 'grupos' && e.present)
    if (nav && productions.length > 0) restoC.push(nodesC.grupos)
    const temMusica = model.videoList.length > 0 || discography.length > 0 || !!acf.spotify
    const abasDaBarra = abasDoArtista({
        ator: abrePelasObras(artist.acf?.roles, groups.length > 0, lancamentosDe(discography)), temMusica, musicas: model.videoList.length + discography.length, obras: productions.length,
        premios: model.awards.length, temCarreira: hasStoryChapters, temUniverso: relatedArtists.some(r => r.id !== artist.id) || groups.length > 0,
        grupo: groups[0] ? stripHtml(groups[0].title?.rendered ?? '') : null, noticias: Math.min(3, relatedPosts.length),
        linhaUnica: temLinhaUnica(lancamentosDe(discography), obrasNaTela(productions), lancamentosDe(discografiaDoGrupo)),
    }, nomesDasAbas(tC))

    // Cada produto aparece uma vez por página: meio, lateral, prêmios e prateleiras dividem a mesma lista (antes a
    // mesma camiseta saía em 3 blocos). Pool curto deixa o último bloco menor ou o tira, em vez de repetir.
    const doArtista = shopProducts.filter(p => !p.descoberta)
    const doGrupo = groupShopProducts.filter(p => !p.descoberta && !doArtista.some(a => a.id === p.id))
    const [paraMeio, paraLateral, paraPremios] = repartirSemRepetir([...doArtista, ...doGrupo], [3, 3, 1])
    const usados = new Set([...paraMeio, ...paraLateral, ...paraPremios].map(p => p.id))
    const prateleiraArtista = shopProducts.filter(p => !usados.has(p.id))
    const prateleiraGrupo = groupShopProducts.filter(p => !usados.has(p.id))

    const lojaMeio = (
        <LojaEmLinha bloco="ficha-artista-loja-meio" products={paraMeio}
            // O título diz de onde vem o que está à vista: antes era "Para quem curte {artista}" mesmo mostrando merch do grupo.
            title={shopFallback ? (shopFallbackTipo === 'merch' ? 'Achados de K-pop' : 'Da nossa Loja')
                : shopProducts.length > 0 ? `Para fãs de ${name}`
                : connectionGroup ? `Merch do ${stripHtml(connectionGroup.title.rendered)}` : `Para fãs de ${name}`}
            href={shopFallback ? '/loja' : `/loja/artista/${artist.slug}`}
            contexto={shopFallback ? 'artista:fallback:meio' : `artista:${artist.slug}:meio`} />
    )

    // Uma caixa só, com até 3 produtos em linha. Os contextos lateral/lateral2 continuam iguais aos dos
    // dois cartões grandes de antes, para o ranking de cliques seguir comparável.
    const [destaqueA, destaqueB, destaqueC] = paraLateral
    const itensLateral = ([[destaqueA, 'lateral'], [destaqueB, 'lateral2'], [destaqueC, 'lateral3']] as const)
        .flatMap(([product, sufixo]) => (product ? [{ product, contexto: `artista:${artist.slug}:${sufixo}` }] : []))
        .filter((x, i, arr) => arr.findIndex((y) => y.product.id === x.product.id) === i)
    const lojaLateral = itensLateral.length > 0 ? (
        <LojaLateral bloco="ficha-artista-loja-lateral" itens={itensLateral}
            title={shopFallback ? 'Da nossa Loja' : `Para fãs de ${name}`} />
    ) : null

    const destaquePremios = paraPremios[0]
    const lojaPremios = destaquePremios ? (
        <LojaDestaque product={destaquePremios} bloco="ficha-artista-loja-premios" contexto={`artista:${artist.slug}:premios`} title="Para comemorar junto" />
    ) : null

    const shopSection = (
        <ShopRelatedSection bloco="ficha-artista-loja"
            title={shopFallback ? 'Para sua coleção' : `${name} na sua coleção`}
            products={prateleiraArtista}
            href={shopFallback ? '/loja' : `/loja/artista/${artist.slug}`}
            verTudoLabel={shopFallback ? 'Ver toda a loja' : `Ver tudo de ${name}`}
            contexto={shopFallback ? 'artista:fallback' : `artista:${artist.slug}`}
            secondary={connectionGroup ? {
                title: `Também é do ${stripHtml(connectionGroup.title.rendered)}: leva a loja completa`,
                products: prateleiraGrupo,
                href: `/loja/grupo/${connectionGroup.slug}`,
                verTudoLabel: `Ver tudo de ${stripHtml(connectionGroup.title.rendered)}`,
                contexto: `artista:${artist.slug}:grupo:${connectionGroup.slug}`,
            } : undefined}
        />
    )

    return (
        <>
            <JsonLd data={{
                '@context': 'https://schema.org', '@type': 'Person',
                name, alternateName: alternateNames(name, acf.name_hangul), url: artistUrl,
                image: image ? { '@type': 'ImageObject', url: image.src } : undefined,
                birthDate: toIsoDateString(acf.birth_date), deathDate: toIsoDateString(acf.death_date),
                // Sem `nationality`: era 'Korean' fixo para todos, inclusive
                // artistas filipinas, japonesas e tailandesas. Nenhum campo real o sustenta.
                birthPlace: acf.birth_place,
                jobTitle: roleLabels.join(', ') || undefined,
                memberOf: groups.length > 0
                    ? groups.map(g => ({ '@type': 'MusicGroup', name: stripHtml(g.title.rendered), url: `${SITE_URL}${href('group', { slug: g.slug }, locale)}` }))
                    : undefined,
                // Wikipedia primeiro: é a referência que o Google usa para
                // desambiguar a pessoa no Knowledge Graph (ver lib/seo/entidade.ts).
                sameAs: juntarSameAs([urlWikipedia(acf.wikipedia_title, artist.content.rendered)], socialEntries.map(s => s.url)),
                // Filmografia no schema: a busca dominante por artista é "<nome> filmes e programas de tv".
                performerIn: performerIn(productions, slug => `${SITE_URL}${href('production', { slug }, locale)}`),
                gender: generoSchema(acf.gender),
                height: alturaSchema(acf.height),
                affiliation: agencyName ? { '@type': 'Organization', name: agencyName } : undefined,
                description: stripHtml(artist.content.rendered).slice(0, 200) || undefined,
            }} />
            <ProfileProseStyles scope="artist-bio" accent={accent} />
            <JsonLd data={{
                '@context': 'https://schema.org', '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: tEntity('breadcrumb.artists'), item: `${SITE_URL}${href('artists', undefined, locale)}` },
                    { '@type': 'ListItem', position: 2, name, item: artistUrl },
                ],
            }} />


            <ReadingBarDoArtista slug={artist.slug} conexoes={conexoes} backHref={href('artists', undefined, locale)} backLabel={tEntity('breadcrumb.artists')} tagLabel={roleLabels[0]} title={name} pageUrl={artistUrl} pageAnchors={abasDaBarra.map(a => ({ href: a.href, label: a.quantos ? `${a.label} (${a.quantos})` : a.label }))} caminho={[{ href: href('home', undefined, locale), label: tEntity('breadcrumb.home') }, { href: href('artists', undefined, locale), label: tEntity('breadcrumb.artists') }, ...(groups[0] ? [{ href: href('group', { slug: groups[0].slug }, locale), label: primaryGroupName ?? '' }] : [])]} />

            <RegistrarVisita item={{ slug: artist.slug, nome: name, foto: image?.src ?? null, papel: roleLabels[0] ?? null }} />
            <div hidden data-variante="artista-c" />
            <ArtistFichaC
                especial={especial}
                temas={temas}
                artist={artist} name={name} image={image} roleLabels={roleLabels}
                groups={groups} agency={agency} productions={productions} relatedPosts={relatedPosts}
                relatedArtists={relatedArtists} discography={discography} discografiaDoGrupo={discografiaDoGrupo} model={model} magra={magra}
                lojaMeio={locale === 'en' ? <>{lojaMeio}<div className="mt-4"><AmazonForaDoBrasil tipo="artista" slug={artist.slug} nome={name} /></div></> : lojaMeio} lojaLateral={lojaLateral} lojaPremios={lojaPremios} nodes={nodesC} resto={restoC} quiz={<QuizFacts entityId={artist.id} entitySlug={artist.slug} entityType="artist" entityName={name} />}
                titulos={{ dossier: t('blocks.dossier'), story: t('blocks.artistStoryTitle', { name }), awards: t('ui.awardsTitle') }}
            />
            {shopSection}
            {companyMentions.length > 0 && (
                <div className="page-wrap py-6">
                    <MencionadoAcervo mentions={companyMentions} title="Marcas associadas no acervo" />
                </div>
            )}
            <LojaDeslizante product={(shopProducts.length > 0 ? shopProducts : groupShopProducts)[2]} bloco="ficha-artista-loja-deslizante" contexto={`artista:${artist.slug}:deslizante`} />
            <ListaProxima slug={artist.slug} />
            <CompreEnMexico locale={locale} contexto={`artista:${artist.slug}:mx`} />

            {/* Guias só existem em português. */}
            {locale === DEFAULT_LOCALE && relatedHubs.length > 0 && (
                <div className="page-wrap py-8 border-t border-border/40">
                    <div className="mb-4">
                        <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">{t('explore')}</p>
                        <h2 className="text-[18px] font-black tracking-[-0.03em]">{t('relatedGuides')}</h2>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {relatedHubs.map(hub => (
                            <Link key={hub.slug} href={`/guias/${hub.slug}`}
                                className="touch-target border border-border bg-surface p-4 transition-colors hover:border-accent/60 hover:bg-accent/5">
                                <h3 className="text-[15px] font-black leading-snug text-foreground">{hub.shortTitle}</h3>
                                <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-muted">{hub.description}</p>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            <ArtistColophon artist={artist} name={name} accent={accent} />

            <QuizWidget category="k-pop" />

            {relatedArtists.length > 0 ? (
                <ArtistNextRead artists={relatedArtists} connectionGroup={connectionGroup} agency={agency} accent={accent} />
            ) : (
                <div className="border-t border-border/40">
                    <div className="page-wrap py-6">
                        <div className="flex flex-wrap gap-4">
                            <Link href={href('artists', undefined, locale)} className="touch-target inline-flex items-center font-mono text-[12px] text-muted transition-colors hover:text-accent">{t('artist.allArtists')}</Link>
                            <Link href={href('groups', undefined, locale)} className="touch-target inline-flex items-center font-mono text-[12px] text-muted transition-colors hover:text-accent">{t('artist.kpopGroups')}</Link>
                        </div>
                    </div>
                </div>
            )}

            {idiomas && idiomas.links.length > 0 && <LanguageSwitcher {...idiomas} />}
            <ScrollToTop />
        </>
    )
}
