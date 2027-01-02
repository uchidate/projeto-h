import { getTranslations } from 'next-intl/server'
import { especiaisCom, especialDe } from '@/lib/movimento/receitas'
import { comTituloNoIdioma } from '@/lib/i18n/titulo-no-idioma'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getArtistBySlug, getArtistsByIds, getRelatedArtists } from '@/lib/wordpress/artists'
import { getProductionsByArtist } from '@/lib/wordpress/productions'
import { getGroupsByIds, getGroupsByMemberId } from '@/lib/wordpress/groups'
import { getPosts, getCategories } from '@/lib/wordpress/posts'
import { getAgencyById } from '@/lib/wordpress/agencies'
import { SITE_URL, buildOgImageUrl } from '@/lib/constants/site'
import { stripHtml, getWPImage } from '@/lib/utils'
import { buildWordPressMetadata } from '@/lib/seo/wordpress'
import { WpEditSetter } from '@/components/ui/WpEditContext'
import { ArtistDetailPage } from '@/components/artists/ArtistDetailPage'
import { getHubsForArtist } from '@/lib/guias/hub-lookup'
import { getStoreProductsByArtistId, getStoreProductsByGroupId } from '@/lib/wordpress/store'
import { ordenarPrateleira } from '@/lib/wordpress/store-ranking'
import { comDescobertas, getVitrineGeral } from '@/lib/wordpress/vitrine'
import { getMusicReleases, type MusicRelease } from '@/lib/wordpress/music'
import { getArtigosDeAlbum, ligarArtigosAosAlbuns } from '@/lib/blog/albumArticles'
import type { AlbumDaDiscografia } from '@/components/blocks/Discografia'
import { applyArtistManifestPreview, applyArtistProductionsPreview } from '@/lib/agencies/preview'
import { RastreioDeRolagem } from '@/components/analytics/RastreioDeRolagem'

import { href } from '@/lib/i18n/routes'
import type { Locale } from '@/lib/i18n/config'
import { availableLocales, indexableLocales, localizeEntity, semTraducao } from '@/lib/i18n/entity-translation'
import { buildAlternates } from '@/lib/i18n/alternates'
import { buildLanguageLinks } from '@/lib/i18n/language-links'
import { AvisoSemTraducao } from '@/components/i18n/AvisoSemTraducao'
import { DEFAULT_LOCALE, LOCALE_META } from '@/lib/i18n/config'
import { fichaFina } from '@/lib/i18n/ficha-fina'
import { metaDescription } from '@/lib/seo/metaDescription'
import { getMencoesNoAcervo } from '@/lib/wordpress/mentions'

/**
 * Ficha de artista, compartilhada entre idiomas — ver D2 em
 * docs/I18N-ARQUITETURA.md. A rota de `app/[locale]`
 * só resolve o slug e o idioma e delegam para cá.
 *
 * Em outro idioma, a ficha só existe com tradução publicada (`hasLocale`) e o
 * texto vem da sobreposição `translations` (lib/i18n/entity-translation.ts).
 */
function paraAlbum(r: MusicRelease): AlbumDaDiscografia {
    return {
        id: String(r.id),
        title: r.title,
        type: r.release_type === 'album' ? 'ALBUM'
            : r.release_type === 'ep' ? 'EP'
            : r.release_type === 'compilation' ? 'COMPILATION'
            : 'SINGLE',
        releaseYear: r.release_date ? parseInt(r.release_date.slice(0, 4)) : null,
        coverUrl: r.cover_url,
        spotifyUrl: r.spotify_url ?? '',
        tracks: [],
    }
}

export async function buildArtistMetadata(slug: string, locale: Locale): Promise<Metadata> {
    const found = await getArtistBySlug(slug)
    if (!found) return {}
    // Sem tradução publicada: mesma ficha em português como conteúdo, fora do índice
    // e com canonical na versão original (D10 em docs/I18N-V2.md).
    if (semTraducao(found, locale)) {
        return { ...(await buildArtistMetadata(slug, DEFAULT_LOCALE)), robots: { index: false, follow: true } }
    }
    const artist = localizeEntity(found, locale, 'artist')
    const t = await getTranslations({ locale, namespace: 'entity' })

    const name = stripHtml(artist.title.rendered)
    const image = getWPImage(artist._embedded, artist.featured_image_url, name)
    const url = `${SITE_URL}${href('artist', { slug }, locale)}`

    // Título manual do Rank Math tem prioridade; fallback mantém a palavra-chave do perfil.
    const title = (artist.meta?.rank_math_title as string | undefined) || t('artist.metaTitle', { name })
    const description = (artist.meta?.rank_math_description as string | undefined)
        || (artist.content.rendered
            ? metaDescription(stripHtml(artist.content.rendered))
            : t('artist.metaDescription', { name }))

    const ogImage = buildOgImageUrl({
        title,
        subtitle: description,
        image: image?.src,
        type: 'artist',
    })

    const metadata = buildWordPressMetadata({
        title,
        description,
        url,
        image,
        ogImageOverride: ogImage,
        languages: buildAlternates('artist', { slug }, locale, indexableLocales(found, 'artist')).languages,
        ogLocale: LOCALE_META[locale].ogLocale,
    })
    // Tradução de uma frase só é conteúdo raso: acessível, mas fora do índice.
    return locale !== DEFAULT_LOCALE && fichaFina(artist.content.rendered)
        ? { ...metadata, robots: { index: false, follow: true } }
        : metadata
}

export async function ArtistRoute({ slug, locale }: { slug: string; locale: Locale }) {
    const sourceArtist = await getArtistBySlug(slug)
    if (!sourceArtist) notFound()
    const emFallback = semTraducao(sourceArtist, locale)
    const [languageLinks, tSwitcher] = await Promise.all([
        buildLanguageLinks('artist', { slug }, locale, availableLocales(sourceArtist)),
        getTranslations({ locale, namespace: 'entity.switcher' }),
    ])
    const artist = localizeEntity(await applyArtistManifestPreview(sourceArtist), locale, 'artist')
    const name = stripHtml(artist.title.rendered)

    const groupIds = artist.acf?.groups ?? []

    const [productionsRaw, groups, { items: relatedPosts }, agency, wpReleases, categories, shopProducts] = await Promise.all([
        getProductionsByArtist(slug),
        groupIds.length > 0 ? getGroupsByIds(groupIds) : getGroupsByMemberId(artist.id),
        getPosts({ mentionsType: 'artist', mentionsSlug: slug, perPage: 4, orderby: 'date', includeContent: false, revalidate: 21600 }),
        artist.acf?.agency ? getAgencyById(artist.acf.agency) : Promise.resolve(null),
        getMusicReleases({ artistId: artist.id }),
        getCategories(),
        getStoreProductsByArtistId(artist.id),
    ])
    const productions = await applyArtistProductionsPreview(slug, productionsRaw)
    const categoryMap = Object.fromEntries(categories.map(c => [c.id, { name: c.name, slug: c.slug }]))

    const discographyBase: AlbumDaDiscografia[] = wpReleases.map(paraAlbum)
    // Álbum com artigo no site ganha o link na discografia (só em PT: os artigos EN usam outra rota).
    const artigosDeAlbum = locale === DEFAULT_LOCALE && discographyBase.length > 0 ? await getArtigosDeAlbum('artist', slug) : []
    const ligacoesDeAlbum = ligarArtigosAosAlbuns(discographyBase, artigosDeAlbum)
    const discography: AlbumDaDiscografia[] = discographyBase.map(album => ({ ...album, articleHref: ligacoesDeAlbum[album.id] }))

    const connectionGroup = groups.find(group => group.acf?.active !== false) ?? groups[0]
    const groupMemberIds = (connectionGroup?.acf?.members ?? []).filter(id => id !== artist.id)
    const primaryRole = artist.acf?.roles?.[0] ?? undefined
    // Lançamentos do grupo para a linha do tempo única: só de quem ainda está nele, para não creditar o que saiu depois.
    const grupoDaLinha = groups[0]?.acf?.members?.includes(artist.id) ? groups[0] : undefined
    const [groupShopProductsRaw, relatedArtists, releasesDoGrupo] = await Promise.all([
        connectionGroup && locale === DEFAULT_LOCALE ? getStoreProductsByGroupId(connectionGroup.id) : Promise.resolve([]),
        groupMemberIds.length > 0
            ? getArtistsByIds(groupMemberIds.slice(0, 10))
            : getRelatedArtists(artist.id, artist.acf?.agency ?? undefined, primaryRole),
        grupoDaLinha ? getMusicReleases({ groupId: grupoDaLinha.id, perPage: 100 }) : Promise.resolve([]),
    ])
    const discografiaDoGrupo: AlbumDaDiscografia[] = (releasesDoGrupo ?? []).map(paraAlbum)
    const groupShopProducts = connectionGroup
        ? ordenarPrateleira(groupShopProductsRaw, `artista:${slug}:grupo:${connectionGroup.slug}`)
        : groupShopProductsRaw

    // Nem artista nem grupo têm produto próprio ainda: cai na vitrine geral
    // em destaque em vez de esconder o bloco — a loja precisa aparecer em
    // toda página, não só onde já existe cobertura própria de produto.
    // Quem é de grupo ou cantor recebe itens de K-pop; ator/apresentador, comida e K-beauty de dorama.
    const tipoVitrine = !connectionGroup && (primaryRole === 'actor' || primaryRole === 'host') ? 'drama' : 'merch'
    const donoDaPagina = { artistas: [artist.id], grupos: connectionGroup ? [connectionGroup.id] : [] }
    const semProdutoProprio = locale === DEFAULT_LOCALE && shopProducts.length === 0 && groupShopProducts.length === 0
    const shopFallbackProducts = semProdutoProprio
        // Cada ficha sorteia a sua parte do pool: antes as 436 exibições em 60 d mostravam os mesmos 8 em toda ficha (4 cliques).
        ? await getVitrineGeral('artista:fallback', 8, tipoVitrine, `artista:${slug}`, donoDaPagina)
        : []
    const shopProductsFicha = semProdutoProprio
        ? shopFallbackProducts
        : (locale === DEFAULT_LOCALE ? await comDescobertas(ordenarPrateleira(shopProducts, `artista:${slug}`), `artista:${slug}`, donoDaPagina) : [])

    const relatedHubs = getHubsForArtist(artist)
    const especial = locale === DEFAULT_LOCALE ? await especialDe('artist', slug) : null
    const temas = locale === DEFAULT_LOCALE ? await especiaisCom('artistas', slug) : []
    const companyMentions = locale === DEFAULT_LOCALE
        ? await getMencoesNoAcervo(name, 3, { excluirCpt: 'artist', excluirSlug: slug, tipos: ['company'] })
        : []

    return (
        <>
        <WpEditSetter postId={artist.id} postType="artist" />
            {emFallback && <AvisoSemTraducao locale={locale} hrefOriginal={href('artist', { slug }, DEFAULT_LOCALE)} />}
        <RastreioDeRolagem caminho={href('artist', { slug }, locale)} />
        <ArtistDetailPage
            artist={artist}
            especial={especial}
            temas={temas}
            productions={comTituloNoIdioma(productions, 'production', locale)}
            groups={groups}
            relatedPosts={locale === DEFAULT_LOCALE ? relatedPosts : []}
            categoryMap={categoryMap}
            agency={agency ?? undefined}
            relatedArtists={relatedArtists}
            connectionGroup={groupMemberIds.length > 0 ? connectionGroup : undefined}
            discography={discography}
            discografiaDoGrupo={discografiaDoGrupo}
            relatedHubs={relatedHubs}
            shopProducts={shopProductsFicha}
            groupShopProducts={groupShopProducts}
            shopFallback={semProdutoProprio} shopFallbackTipo={tipoVitrine}
            companyMentions={companyMentions}
            idiomas={{ availableIn: tSwitcher('availableIn'), dismissLabel: tSwitcher('dismiss'), links: languageLinks }}
        />
        </>
    )
}
