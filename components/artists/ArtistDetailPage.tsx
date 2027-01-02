import { abasDoArtista } from '@/lib/artists/abas'
import { abrePelasObras, lancamentosDe } from '@/lib/artists/emMusica'
import { temLinhaUnica } from '@/lib/artists/linhaUnica'
import { obrasNaTela } from '@/lib/artists/naTela'
import { nomesDasAbas } from '@/lib/artists/nomes-das-abas'
import { useLocale, useTranslations } from 'next-intl'
import { href } from '@/lib/i18n/routes'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'
import type { WPArtist, WPProduction, WPGroup, WPPost, WPAgency } from '@/lib/wordpress/types'
import type { ArchiveHub } from '@/lib/guias/types'
import { getWPImage, stripHtml } from '@/lib/utils'
import { SITE_URL } from '@/lib/constants/site'
import { ScrollToTop } from '@/components/ui/ScrollToTop'
import type { AlbumDaDiscografia } from '@/components/blocks/Discografia'
import { firstSentence } from '@/lib/seo/firstSentence'
import { QuizWidget } from '@/components/quiz/QuizWidget'
import { QuizFacts } from '@/components/quiz/QuizFacts'
import { buildArtistProfileModel } from '@/lib/profiles/artistProfile'
import { ArtistFichaC } from '@/components/artists/ArtistFichaC'
import type { ItemDoIndice } from '@/lib/movimento/paginas'
import { ReadingBarDoArtista } from '@/components/artists/lista/ReadingBarDoArtista'
import { ListaProxima, type IdiomasDaPagina } from '@/components/artists/lista/ListaNavegacao'
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher'
import { RegistrarVisita } from '@/components/artists/lista/RegistrarVisita'
import { ArtistColophon } from '@/components/artists/ArtistColophon'
import { renderProfileEntries, isInterstitial, CHAVE_DE_ANUNCIO, type ProfileEntry } from '@/components/profiles/ProfileSection'
import { fichaMagra } from '@/lib/artists/fichaMagra'
import { buildArtistProfileEntries } from '@/components/profiles/ArtistProfileBlocks'
import { LojaDestaque } from '@/components/loja/LojaDestaque'
import { CompreEnMexico } from '@/components/ui/CompreEnMexico'
import { LojaLateral } from '@/components/loja/LojaLateral'
import { LojaDeslizante } from '@/components/loja/LojaDeslizante'
import { repartirSemRepetir } from '@/lib/wordpress/store-pagina'
import { LojaEmLinha } from '@/components/loja/LojaEmLinha'
import { AmazonForaDoBrasil } from '@/components/amazon/AmazonForaDoBrasil'
import { ShopRelatedSection } from '@/components/loja/ShopRelatedSection'
import type { StoreProduct } from '@/lib/wordpress/store'
import type { MencaoAcervo } from '@/lib/wordpress/mentions'
import { MencionadoAcervo } from '@/components/companies/MencionadoAcervo'
import { localizePlace } from '@/lib/i18n/place'
import { montarFaqDoArtista } from '@/components/artists/detalhe/montarFaq'
import { DadosEstruturadosArtista } from '@/components/artists/detalhe/DadosEstruturadosArtista'
import { GuiasRelacionados } from '@/components/artists/detalhe/GuiasRelacionados'
import { FimDaFicha } from '@/components/artists/detalhe/FimDaFicha'

interface Props {
    artist: WPArtist
    productions?: WPProduction[]
    groups?: WPGroup[]
    relatedPosts?: WPPost[]
    agency?: WPAgency
    relatedArtists?: WPArtist[]
    connectionGroup?: WPGroup
    discography?: AlbumDaDiscografia[]
    discografiaDoGrupo?: AlbumDaDiscografia[]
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
    const faqItems = montarFaqDoArtista({ t, locale, name, acf, age, roleLabels, latestChapter, birthPlace, bioLead, primaryGroupName, agencyName, groups, productions })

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
            <DadosEstruturadosArtista artist={artist} name={name} acf={acf} roleLabels={roleLabels} socialEntries={socialEntries} accent={accent}
                image={image} artistUrl={artistUrl} groups={groups} productions={productions} agencyName={agencyName} locale={locale} tEntity={tEntity} />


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
                <GuiasRelacionados relatedHubs={relatedHubs} t={t} />
            )}

            <ArtistColophon artist={artist} name={name} accent={accent} />

            <QuizWidget category="k-pop" />

            <FimDaFicha relatedArtists={relatedArtists} connectionGroup={connectionGroup} agency={agency} accent={accent} locale={locale} t={t} />

            {idiomas && idiomas.links.length > 0 && <LanguageSwitcher {...idiomas} />}
            <ScrollToTop />
        </>
    )
}
