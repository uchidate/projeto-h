import { intlLocale } from '@/lib/i18n/format'
import Image from 'next/image'
import { BrandDot } from '@/components/ui/BrandDot'
import Link from '@/components/i18n/LocalizedLink'
import { Clock, Calendar, Eye, Tag, Film, User } from 'lucide-react'
import { QuizWidget } from '@/components/ui/QuizWidget'
import { QuizEmbedLoader } from '@/components/blog/QuizEmbedLoader'
import type { QuizCategory } from '@/lib/wordpress/quiz'
import { quizCategoryFromBlog } from '@/lib/quiz/categoryMeta'
import type { WPPost } from '@/lib/wordpress/types'
import { formatDateTime, getWPImage, getWPTerms, stripHtml, readingTime } from '@/lib/utils'
import { assinaturaDoPost, ehColuna } from '@/lib/blog/assinaturas'
import { dataComFuso } from '@/lib/blog/tempoRelativo'
import { catStyleTema as catStyle } from '@/lib/blog/catStyle'
import { SITE_URL, SITE_NAME, buildOgImageUrl } from '@/lib/constants/site'
import { splitContentForAd, splitContentForAds } from '@/lib/utils/injectAd'
import { JsonLd } from '@/components/seo/JsonLd'
import { buildArticleSchema, buildVideoSchema, extractYoutubeIds } from '@/lib/seo/jsonld'
import { CompartilharBotao } from '@/components/ui/CompartilharBotao'
import { EntityActionBar } from '@/components/ui/EntityActionBar'
import { AdSlotInline } from '@/components/ui/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import { BlogReadingProgress } from '@/components/blog/BlogReadingProgress'
import { BlogToc } from '@/components/blog/BlogToc'
import { BlogEntityCard, type EntidadeDoCard } from '@/components/blog/BlogEntityCard'
import { BlogPerfilPrincipal } from '@/components/blog/BlogPerfilPrincipal'
import { RegistrarVisita } from '@/components/artists/lista/RegistrarVisita'
import { ContentStateButton } from '@/components/features/ContentStateButton'
import { BlogBackToTop } from '@/components/blog/BlogBackToTop'
import { BlogSuggestedNext } from '@/components/blog/BlogSuggestedNext'
import { ShopRelatedSection } from '@/components/ui/ShopRelatedSection'
import { LojaDeslizante } from '@/components/ui/LojaDeslizante'
import { LojaEmLinha } from '@/components/ui/LojaEmLinha'
import { StoreCard } from '@/components/ui/StoreCard'
import type { StoreProduct } from '@/lib/wordpress/store'
import { BlogContinuar } from '@/components/blog/BlogContinuar'
import { BlogTextShare } from '@/components/blog/BlogTextShare'
import { BlogMobileReadMore } from '@/components/blog/BlogMobileReadMore'
import { BlogDaysUntil } from '@/components/blog/BlogDaysUntil'
import { FOOD_CATEGORY_LABELS, FOOD_CATEGORY_EMOJI } from '@/lib/wordpress/foods'
import { COMPANY_INDUSTRY_LABELS, COMPANY_INDUSTRY_EMOJI } from '@/lib/wordpress/companies'
import { buildArticleModel } from '@/lib/blog/articleModel'
import { GutenbergArticleRenderer } from '@/components/blog/GutenbergArticleRenderer'
import { toRgba } from '@/lib/agencies/presentation'
import { ArticleSidebarAd } from '@/components/blog/ArticleSidebarAd'
import { metaDescription } from '@/lib/seo/metaDescription'
import { buildRelatedPreviewMap, enhanceArticleHtml } from '@/lib/blog/htmlDoArtigo'

interface Props {
    post: WPPost
    relatedPosts?: WPPost[]
    shopProducts?: StoreProduct[]
    /** Grupo/artista de onde vem a maior parte de `shopProducts` (null: escolhidos pelo assunto do texto). */
    origemLoja?: string | null
    /** Produtos escolhidos pelo redator dentro do texto (bloco `product`). */
    produtosNoTexto?: StoreProduct[]
}

function SeloColuna() {
    return (
        <span className="rounded-sm bg-foreground px-1.5 py-0.5 font-mono text-[10px] font-black uppercase tracking-[0.12em] text-background">
            Coluna
        </span>
    )
}

export function BlogPostPage({ post, relatedPosts = [], shopProducts: shopProductsDaPagina = [], origemLoja = null, produtosNoTexto = [] }: Props) {
    /* Hallmark · macrostructure: Long Document · genre: editorial · theme: editorial tokens
     * audience: leitores de cultura coreana · use: leitura e descoberta · tone: editorial
     * pre-emit critique: P5 H4 E4 S5 R4 V4
     */
    const title = stripHtml(post.title.rendered)
    const excerpt = stripHtml(post.excerpt.rendered)
    const summary = post.acf?.subtitle?.trim() || excerpt
    const image = getWPImage(post._embedded, post.featured_image_url)
    const categories = getWPTerms(post._embedded, 'category')
    const tags = getWPTerms(post._embedded, 'post_tag')
    const assinatura = assinaturaDoPost(categories, tags)
    const coluna = ehColuna(tags)
    const mins = post.acf?.reading_time
        ?? readingTime(post.content?.rendered ?? '')
    const postUrl = `${SITE_URL}/blog/${post.slug}`
    const wasUpdated = Boolean(post.modified) && post.modified.slice(0, 16) !== post.date.slice(0, 16)
    const cat = categories[0]
    const isNewsPost = categories.some(category => category.slug === 'noticias-k-pop')
    const articleSection = isNewsPost
        ? (categories.find(category => category.slug === 'noticias-k-pop')?.name ?? cat?.name)
        : cat?.name
    const cs = catStyle(cat?.slug)
    // Quando o artigo tem um único protagonista claro (grupo ou, na ausência de
    // grupo, artista solo) com cor oficial cadastrada, ela substitui a cor
    // genérica da categoria — "veste" o artigo na identidade do protagonista
    // sem tocar no resto do tema. Grupo tem prioridade sobre artista solo.
    const primaryGroupColor = post.related_entities?.groups?.length === 1
        ? post.related_entities.groups[0].color ?? null
        : (post.related_entities?.groups?.length ?? 0) === 0 && post.related_entities?.artists?.length === 1
            ? post.related_entities.artists[0].color ?? null
            : null
    const accentColor = primaryGroupColor ?? cs.color

    // Variante B (venceu o teste A/B em 2026-09-27): sem a trava "Saiba mais" no celular, card do grupo no texto e lateral fixa só com índice + anúncio.
    // Quem o texto cita, com foto: grupos primeiro, depois artistas (até 7). Menos de 2 com foto não vale um card.
    const citados: EntidadeDoCard[] = [
        ...(post.related_entities?.groups ?? []).filter(g => g.image).map(g => ({ name: g.name, href: `/groups/${g.slug}`, image: g.image, tipo: 'grupo' as const })),
        ...(post.related_entities?.artists ?? []).filter(x => x.image).map(x => ({ name: x.name, href: `/artists/${x.slug}`, image: x.image, tipo: 'artista' as const })),
        ...(post.related_entities?.productions ?? []).filter(x => x.image).map(x => ({ name: x.title, href: `/productions/${x.slug}`, image: x.image, tipo: 'producao' as const })),
    ].slice(0, 7)
    const cardGrupo = citados.length >= 1
        ? <BlogEntityCard titulo={citados.every(c => c.tipo === 'producao') ? 'Produções citadas no texto' : 'Perfis citados no texto'} itens={citados} color={primaryGroupColor} />
        : null

    // Protagonista do artigo: o primeiro grupo com foto, senão o primeiro artista, senão a produção. Só vale quando o texto
    // trata de UMA pessoa ou grupo (até 2 entidades citadas); com muita gente no texto, ninguém é o protagonista.
    const perfilPrincipal = citados.length > 0 && citados.length <= 2 ? citados[0] : null
    const relatedPreviews = buildRelatedPreviewMap(post)
    const structuredModel = post.article_blocks?.length ? buildArticleModel(post.article_blocks) : null
    const enhancedContent = structuredModel
        ? { html: '', headings: structuredModel.headings }
        : enhanceArticleHtml(post.content.rendered, relatedPreviews)
    const [articleLead, restContent] = splitContentForAd(enhancedContent.html, 1)
    // Densidade conservadora: uma tela real de leitura entre unidades e no
    // máximo duas no corpo; leaderboard/sidebar já monetizam o restante.
    const contentSegments = splitContentForAds(restContent, {
        minParagraphs: 7,
        everyParagraphs: 5,
        maxAds: 2,
        minCharsBetweenAds: 1200,
        minTailChars: 600,
    })

    const quizCategory: QuizCategory = quizCategoryFromBlog(cat?.slug)
    // O primeiro item já aparece como sugestão individual logo após a leitura.
    // Evitar repeti-lo mantém o encerramento editorial útil e menos mecânico.
    // A sugestão no meio do texto saiu em 2026-11-01: 0 cliques em 318 vistas (Umami, 28 dias, humanos); o card de
    // perfis citados, que leva a uma ficha, teve 4% e sobe para logo depois da abertura.
    const moreRelatedPosts = relatedPosts.slice(1, 5)
    // Guia de produto: o próprio texto é a vitrine. A faixa "Achados" no meio sai, e a vitrine do fim não repete
    // o que o guia já mostrou (pedido do dono, 2026-11-01: módulos parecidos demais depois do texto).
    const guiaDeProduto = post.article_blocks?.some(b => b.name.endsWith('/product')) === true
    const idsNoTexto = new Set(produtosNoTexto.map(p => p.id))
    const shopProducts = guiaDeProduto ? shopProductsDaPagina.filter(p => !idsNoTexto.has(p.id)) : shopProductsDaPagina
    const lojaMeio = shopProducts.length > 0 && !guiaDeProduto
        ? <LojaEmLinha bloco="artigo-loja-meio" products={shopProducts} title={origemLoja ? `Achados de ${origemLoja}` : 'Achados do assunto'} contexto={`blog:${post.slug}:meio`} />
        : null
    const deslizante = shopProducts[3] ?? shopProducts[0]
    // Experimento: metade dos artigos (id par) recebe o fechamento novo, a outra metade
    // mantém o "Leia também". Por artigo e não por visitante: sem cookie e sem risco de
    // hidratação divergente numa página ISR. Cada bloco tem `data-bloco` próprio, então
    // exibição e clique dão a taxa de clique de cada um.
    const fechamentoNovo = post.id % 2 === 0

    const blocosFinais = (
        <>
                            {shopProducts.length > 0 && (
                                <div className="overflow-hidden rounded-xl border border-border bg-surface">
                                    <div className="flex items-center justify-between border-b border-border/60 px-3 py-2.5">
                                        <p className="text-caption font-black uppercase tracking-widest text-muted">Achados</p>
                                        <Link href="/loja" className="text-caption flex items-center gap-0.5 font-bold text-accent hover:underline">Ver tudo →</Link>
                                    </div>
                                    <div className="flex flex-col gap-2 p-2.5">
                                        {shopProducts.slice(0, 3).map(p => <StoreCard key={p.id} product={p} compact contexto={`blog:${post.slug}`} />)}
                                    </div>
                                    <p className="border border-x-0 border-t-0 border-accent/20 bg-accent/4 px-3 py-2 text-[10px] leading-relaxed text-muted">
                                        <strong className="text-foreground">Publicidade afiliada:</strong> podemos receber comissão por compras feitas por links desta vitrine, sem custo extra para você.
                                    </p>
                                </div>
                            )}

                            {categories.length > 1 && (
                                <div className="rounded-md border border-border bg-surface p-4">
                                    <p className="mb-3 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">Categorias</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {categories.map(c => {
                                            const cs2 = catStyle(c.slug)
                                            return (
                                                <Link key={c.id} href={`/blog?category=${c.slug}`}
                                                    className="px-2 py-0.5 text-[11px] font-semibold transition-colors hover:brightness-95"
                                                    style={{ color: cs2.color, backgroundColor: cs2.bg }}>
                                                    {c.name}
                                                </Link>
                                            )
                                        })}
                                    </div>
                                </div>
                            )}
        </>
    )

    return (
        <>
            <div hidden data-variante="artigo-b" />
            <RegistrarVisita item={{ slug: post.slug, nome: title, foto: image?.src ?? null, papel: categories[0]?.name ?? null, tipo: 'artigo', ...(categories[0] ? { categoria: categories[0].slug } : {}) }} />
            <JsonLd
                data={buildArticleSchema({
                    type: coluna ? 'OpinionNewsArticle' : isNewsPost ? 'NewsArticle' : 'BlogPosting',
                    headline: title,
                    description: metaDescription(summary),
                    url: postUrl,
                    datePublished: dataComFuso(post.date),
                    dateModified: dataComFuso(post.modified),
                    image: image?.src
                        ? [image.src, buildOgImageUrl({ title, subtitle: metaDescription(summary), image: image.src, type: 'post' })]
                        : undefined,
                    // A assinatura é nome editorial: para o buscador, o autor é o site.
                    author: { type: 'Organization', name: SITE_NAME, url: `${SITE_URL}/about` },
                    publisher: { name: SITE_NAME, url: SITE_URL },
                    articleSection,
                    keywords: tags.map(t => t.name),
                    wordCount: stripHtml(post.content.rendered).split(/\s+/).filter(Boolean).length,
                })}
            />
            {extractYoutubeIds(post.content.rendered).slice(0, 3).map(id => (
                <JsonLd
                    key={id}
                    data={buildVideoSchema({
                        id,
                        name: title,
                        description: metaDescription(summary),
                        uploadDate: dataComFuso(post.date),
                    })}
                />
            ))}
            <BlogBackToTop />
            <BlogTextShare shareUrl={postUrl} />
            <BlogDaysUntil />
            <BlogReadingProgress
                title={title}
                catName={cat?.name}
                catSlug={cat?.slug}
                catColor={accentColor}
                mins={mins}
                postUrl={postUrl}
                postId={post.id}
            />

            {/* A faixa de categoria e tags saiu do topo (2026-11-01): empilhava 36px de cromo antes do título e repetia o
              * "Explorar por tema" do fim do artigo. As tags continuam lá, no fim. */}

            {/* ── Mobile hero estilo Globo: texto acima, foto full-width abaixo ── */}
            <div className="lg:hidden bg-background px-4 pt-4 pb-3 border-b border-border">
                {cat && (
                    <span className="mb-2 inline-block font-mono text-[10px] font-black uppercase tracking-[0.14em]"
                        style={{ color: cs.color }}>
                        {cat.name}
                    </span>
                )}
                {/* Título mobile: mesmo texto do <h1> desktop, em outro bloco do DOM
                    (o CSS mostra um por breakpoint). Como <h1>, o par virava "múltiplos
                    H1" para crawler — que não aplica breakpoint e enxerga os dois; o
                    Bing acusou 45 páginas assim. Aqui vai role/aria-level: leitor de
                    tela em mobile continua anunciando um cabeçalho nível 1, e o
                    documento tem uma única tag <h1>, a do cabeçalho desktop. */}
                <p role="heading" aria-level={1}
                    className="min-w-0 wrap-anywhere font-black text-[clamp(1.75rem,8vw,2.2rem)] leading-[1.06] tracking-[-0.035em] text-foreground mb-3">
                    {title}<BrandDot />
                </p>
                {summary && (
                    <p className="text-[14px] leading-relaxed text-muted mb-3">{summary}</p>
                )}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted border-t border-border pt-2">
                    {coluna && <SeloColuna />}
                    <span className="font-semibold text-foreground">{assinatura}</span>
                    <time dateTime={dataComFuso(post.date)} className="flex items-center gap-1">
                        <Calendar size={10} /> {formatDateTime(post.date)}
                    </time>
                    {wasUpdated && (
                        <time dateTime={dataComFuso(post.modified)} className="flex items-center gap-1">
                            Atualizado em {formatDateTime(post.modified)}
                        </time>
                    )}
                    <span className="flex items-center gap-1"><Clock size={10} /> {mins} min</span>
                </div>
            </div>
            {image && (
                <div
                    className="oc-hero-media lg:hidden relative w-full aspect-4/3 overflow-hidden bg-surface"
                    style={primaryGroupColor ? { boxShadow: `0 24px 48px -24px ${toRgba(primaryGroupColor, 0.5)}` } : undefined}
                >
                    <Image src={image.src} alt={title} fill priority
                        sizes="100vw" className="object-cover" />
                </div>
            )}
            {image && structuredModel?.creditoCapaHtml && (
                <p className="lg:hidden px-4 pt-1.5 text-[11px] leading-snug text-muted [&_a]:underline" dangerouslySetInnerHTML={{ __html: structuredModel.creditoCapaHtml }} />
            )}

            <div className="page-wrap py-0 sm:py-5 lg:py-6">
                <div className="oc-article-shell sm:border sm:border-border bg-background">
                    <nav aria-label="Caminho de navegação" className="hidden border-b border-border px-4 py-2 sm:block sm:px-6 lg:px-8">
                        <ol className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted">
                            <li><Link href="/" className="transition-colors hover:text-foreground">Início</Link></li>
                            <li className="text-muted/50">/</li>
                            <li><Link href="/blog" className="transition-colors hover:text-foreground">Artigos</Link></li>
                            <li className="text-muted/50">/</li>
                            <li className="truncate sm:overflow-visible sm:whitespace-normal text-foreground">{title}</li>
                        </ol>
                    </nav>

                    {/* Cabeçalho ocupa a largura editorial inteira; a sidebar começa abaixo. */}
                    <header className="hidden px-8 pt-10 lg:block">
                        {cat && (
                            <span className="mb-3 inline-block font-mono text-[10px] font-black uppercase tracking-[0.16em]"
                                style={{ color: cs.color }}>
                                {cat.name}
                            </span>
                        )}
                        <h1 className="mb-5 min-w-0 max-w-[1120px] wrap-anywhere text-[clamp(3.25rem,4.2vw,4rem)] font-black leading-[0.98] tracking-[-0.055em] text-foreground">
                            {title}<BrandDot />
                        </h1>
                        {summary && (
                            <p className="mb-7 max-w-[900px] text-[17px] leading-[1.6] text-muted xl:text-[19px]">
                                {summary.slice(0, 240)}
                            </p>
                        )}

                        {/* Byline — logo abaixo do subtítulo, antes da imagem */}
                        <div className="hidden lg:flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 mb-6">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-muted">
                                {coluna && <SeloColuna />}
                                <span className="flex items-center gap-2 font-semibold text-foreground">
                                    <span className="font-mono text-[10px] font-black text-accent">{assinatura.charAt(0)}</span>
                                    {assinatura}
                                </span>
                                <time dateTime={dataComFuso(post.date)} className="flex items-center gap-1.5">
                                    <Calendar size={12} /> {formatDateTime(post.date)}
                                </time>
                                {wasUpdated && (
                                    <time dateTime={dataComFuso(post.modified)} className="flex items-center gap-1.5">
                                        Atualizado em {formatDateTime(post.modified)}
                                    </time>
                                )}
                                <span className="flex items-center gap-1.5">
                                    <Clock size={12} /> {mins} min
                                </span>
                                {(post.acf?.views ?? 0) >= 100 && (
                                    <span className="flex items-center gap-1.5">
                                        <Eye size={12} /> {post.acf!.views!.toLocaleString(intlLocale())} visualizações
                                    </span>
                                )}
                            </div>
                            <EntityActionBar>
                                <ContentStateButton objectId={post.id} objectType="post" state="saved" label="Salvar leitura" activeLabel="Salvo" />
                                <CompartilharBotao url={postUrl} title={title} size="sm" />
                            </EntityActionBar>
                        </div>
                    </header>

                    <div className="grid grid-cols-1 gap-10 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:pb-8 lg:pt-0 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-stretch xl:gap-10">

                    {/* ── Coluna principal ── */}
                    <div className="min-w-0">
                        {/* Desktop image — depois da autoria, antes do conteúdo */}
                        {image && (
                            <figure
                                className={`oc-hero-media hidden lg:block relative w-full overflow-hidden bg-surface aspect-video ${structuredModel?.creditoCapaHtml ? 'mb-2' : 'mb-10'}`}
                                style={primaryGroupColor ? { boxShadow: `0 32px 64px -28px ${toRgba(primaryGroupColor, 0.5)}` } : undefined}
                            >
                                <Image src={image.src} alt={image.alt || title} fill priority
                                    sizes="(max-width: 1280px) 100vw, calc(100vw - 360px)"
                                    className="object-cover" />
                            </figure>
                        )}
                        {image && structuredModel?.creditoCapaHtml && (
                            <p className="hidden lg:block -mt-8 mb-8 text-[11px] leading-snug text-muted [&_a]:underline" dangerouslySetInnerHTML={{ __html: structuredModel.creditoCapaHtml }} />
                        )}

                        {/* Leaderboard após o bloco título–autoria–imagem: mantém alta
                            viewability sem separar a capa do título nem disputar o LCP. */}
                        {/* No celular, quando o modelo achou o lugar depois do 2º parágrafo, o anúncio vai para lá
                            (article_abertura_celular, ver articleModel); aqui fica só a partir de 640px. */}
                        {ADSENSE.slots.leaderboard && !structuredModel?.guiaDeProduto && (
                            <div className={structuredModel?.adAberturaCelular ? 'max-sm:hidden' : undefined}>
                                <AdSlotInline
                                    slot={ADSENSE.slots.leaderboard}
                                    layout="leaderboard"
                                    analyticsPlacement="article_leaderboard"
                                    mediaQuery={structuredModel?.adAberturaCelular ? '(min-width: 640px)' : undefined}
                                />
                            </div>
                        )}

                        {enhancedContent.headings.length > 2 && (
                            <details className="group mb-7 rounded-md border border-border bg-surface xl:hidden">
                                <summary className="flex cursor-pointer select-none items-center justify-between gap-4 p-4 font-mono text-[10px] font-black uppercase tracking-[0.12em] text-foreground list-none [&::-webkit-details-marker]:hidden">
                                    <span>O que você vai encontrar <span className="text-muted font-semibold normal-case">· {enhancedContent.headings.length} seções</span></span>
                                    <svg className="h-3.5 w-3.5 text-muted transition-transform group-open:rotate-180" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 4l4 4 4-4" /></svg>
                                </summary>
                                <div className="border-t border-border p-4">
                                    <BlogToc headings={enhancedContent.headings} />
                                </div>
                            </details>
                        )}

                        {/* Article content */}
                        <article
                            className="wp-article-content oc-article-reading-column w-full [&_[id]]:scroll-mt-[calc(var(--site-sticky-top,92px)+var(--section-bar-h,44px)+20px)]"
                            style={primaryGroupColor ? { '--color-accent': primaryGroupColor } as React.CSSProperties : undefined}
                        >
                            <BlogMobileReadMore semTrava slug={post.slug}>
                                {structuredModel ? (
                                    <>
                                        <GutenbergArticleRenderer model={structuredModel} cardGrupo={cardGrupo} lojaMeio={lojaMeio} produtos={new Map(produtosNoTexto.map(p => [p.id, p]))} contextoProduto={`artigo:${post.slug}:produto`} />
                                    </>
                                ) : (
                                    <>
                                        <div className="prose dark:prose-invert max-w-none sm:[&_p]:text-justify" dangerouslySetInnerHTML={{ __html: articleLead }} />
                                        {contentSegments.map((segment, i) => (
                                            <div key={i}>
                                                {i === 0 && cardGrupo}
                                                {i === Math.max(2, Math.ceil(contentSegments.length * 0.75)) && contentSegments.length >= 4 && lojaMeio && <div className="my-8">{lojaMeio}</div>}
                                                {i > 0 && ADSENSE.slots.inline && <div className="my-8"><AdSlotInline slot={ADSENSE.slots.inline} layout="content" analyticsPlacement="article_body" /></div>}
                                                <div className="prose dark:prose-invert max-w-none sm:[&_p]:text-justify" dangerouslySetInnerHTML={{ __html: segment }} />
                                            </div>
                                        ))}
                                    </>
                                )}

                                {/* Quiz embed inline — ativado por campo ACF no WP */}
                                {post.acf?.quiz_embed_category && (
                                    <QuizEmbedLoader
                                        category={(post.acf.quiz_embed_category as QuizCategory)}
                                        count={5}
                                    />
                                )}

                                {/* Tags / Explorar por tema */}
                                {tags.length > 0 && (
                                    <div className="mt-10 pt-8 border-t border-border">
                                        <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted mb-3">Explorar por tema</p>
                                        <div className="flex flex-wrap gap-2">
                                            {tags.map(tag => {
                                                const ts = catStyle(tag.slug)
                                                return (
                                                    <Link key={tag.id} href={`/blog?tag=${tag.slug}`}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] transition-opacity hover:opacity-80"
                                                        style={{ color: ts.color, backgroundColor: ts.bg }}>
                                                        <Tag size={9} />
                                                        {tag.name}
                                                    </Link>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Entidades relacionadas / Explore também */}
                                {(() => {
                                    const entities = post.related_entities
                                    const uniqueArtists = (entities?.artists ?? []).filter((a, i, arr) => arr.findIndex(x => x.id === a.id) === i)
                                    const hasArtists = uniqueArtists.length > 0
                                    const hasProductions = (entities?.productions?.length ?? 0) > 0
                                    const hasFoods = (entities?.foods?.length ?? 0) > 0
                                    const hasCompanies = (entities?.companies?.length ?? 0) > 0
                                    if (!hasArtists && !hasProductions && !hasFoods && !hasCompanies) return null
                                    return (
                                        <div className="mt-8 border-t border-border pt-8">
                                            <p className="mb-4 text-xs font-black uppercase tracking-widest text-muted">Explore também</p>
                                            <div className="grid gap-3 sm:grid-cols-2">
                                                {uniqueArtists.map(artist => (
                                                    <Link key={artist.id} href={`/artists/${artist.slug}`}
                                                        className="group flex items-center gap-3 rounded-md border border-border bg-surface p-3 transition-colors hover:border-accent/40">
                                                        <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-surface-hover">
                                                            {artist.image
                                                                ? <Image src={artist.image} alt={artist.name} fill sizes="40px" className="object-cover object-top" />
                                                                : <User className="h-5 w-5 text-muted m-auto mt-2.5" />
                                                            }
                                                        </span>
                                                        <span className="min-w-0">
                                                            <span className="block truncate text-sm font-black text-foreground transition-colors group-hover:text-accent">{artist.name}</span>
                                                            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Artista</span>
                                                        </span>
                                                    </Link>
                                                ))}
                                                {(entities?.productions ?? []).map(prod => (
                                                    <Link key={prod.id} href={`/productions/${prod.slug}`}
                                                        className="group flex items-center gap-3 rounded-md border border-border bg-surface p-3 transition-colors hover:border-accent/40">
                                                        <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-surface-hover">
                                                            {prod.image
                                                                ? <Image src={prod.image} alt={prod.title} fill sizes="40px" className="object-cover" />
                                                                : <Film className="h-5 w-5 text-muted m-auto mt-2.5" />
                                                            }
                                                        </span>
                                                        <span className="min-w-0">
                                                            <span className="block truncate text-sm font-black text-foreground transition-colors group-hover:text-accent">{prod.title}</span>
                                                            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Produção</span>
                                                        </span>
                                                    </Link>
                                                ))}
                                                {(entities?.foods ?? []).map(food => {
                                                    const catEmoji = food.category ? (FOOD_CATEGORY_EMOJI[food.category] ?? '🍽️') : '🍽️'
                                                    const catLabel = food.category ? (FOOD_CATEGORY_LABELS[food.category] ?? 'Culinária') : 'Culinária'
                                                    return (
                                                        <Link key={food.id} href={`/comidas/${food.slug}`}
                                                            className="group flex items-center gap-3 rounded-md border border-border bg-surface p-3 transition-colors hover:border-accent/40">
                                                            <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-surface-hover flex items-center justify-center">
                                                                {food.image
                                                                    ? <Image src={food.image} alt={food.title} fill sizes="40px" className="object-cover" />
                                                                    : <span className="text-[18px]">{catEmoji}</span>
                                                                }
                                                            </span>
                                                            <span className="min-w-0">
                                                                <span className="block truncate text-sm font-black text-foreground transition-colors group-hover:text-accent">{food.title}</span>
                                                                <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                                                                    {catLabel}{food.spicy_level ? ` · ${'🌶'.repeat(Math.min(food.spicy_level, 3))}` : ''}
                                                                </span>
                                                            </span>
                                                        </Link>
                                                    )
                                                })}
                                                {(entities?.companies ?? []).map(company => {
                                                    const indEmoji = company.industry ? (COMPANY_INDUSTRY_EMOJI[company.industry] ?? '🏢') : '🏢'
                                                    const indLabel = company.industry ? (COMPANY_INDUSTRY_LABELS[company.industry] ?? 'Empresa') : 'Empresa'
                                                    return (
                                                        <Link key={company.id} href={`/empresas/${company.slug}`}
                                                            className="group flex items-center gap-3 rounded-md border border-border bg-surface p-3 transition-colors hover:border-accent/40">
                                                            <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-surface-hover flex items-center justify-center">
                                                                {company.image
                                                                    ? <Image src={company.image} alt={company.title} fill sizes="40px" className="object-contain p-1" />
                                                                    : <span className="text-[18px]">{indEmoji}</span>
                                                                }
                                                            </span>
                                                            <span className="min-w-0">
                                                                <span className="block truncate text-sm font-black text-foreground transition-colors group-hover:text-accent">{company.title}</span>
                                                                <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                                                                    {company.is_chaebol ? 'Chaebol · ' : ''}{indLabel}
                                                                </span>
                                                            </span>
                                                        </Link>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    )
                                })()}

                                {/* CTA compartilhamento */}
                                <div className="mt-4 rounded-md border border-border bg-surface p-5">
                                    <p className="font-bold text-foreground mb-1">Gostou? Compartilhe com outros fãs.</p>
                                    <p className="text-[12px] text-muted mb-4">Cada compartilhamento ajuda a comunidade a descobrir mais conteúdo sobre cultura coreana.</p>
                                    <EntityActionBar>
                                        <CompartilharBotao url={postUrl} title={title} menuSide="up" />
                                        <span className="text-border/50 text-[11px] hidden sm:inline">·</span>
                                        <ContentStateButton objectId={post.id} objectType="post" state="saved" label="Salvar leitura" activeLabel="Salvo" />
                                        <ContentStateButton objectId={post.id} objectType="post" state="read" label="Marcar como lido" activeLabel="Lido" />
                                    </EntityActionBar>
                                </div>
                            </BlogMobileReadMore>
                        </article>

                        {/* Sugerido para você — logo abaixo do botão SAIBA MAIS, vira sticky ao subir */}
                        {perfilPrincipal && (
                            <div className="mx-4 mt-6 mb-4 sm:mx-6 sm:mt-8 lg:mx-8">
                                <BlogPerfilPrincipal entidade={perfilPrincipal} color={primaryGroupColor} />
                            </div>
                        )}
                        {!perfilPrincipal && relatedPosts[0] && (
                            <div data-bloco="artigo-sugerido" className="mx-4 mt-6 mb-4 sm:mx-6 sm:mt-8 lg:mx-8">
                                {/* Passa a LISTA, nao o primeiro: a escolha final pula o que este
                                  * visitante ja leu, e isso so o navegador sabe. */}
                                <BlogSuggestedNext candidatos={relatedPosts} stopAtId="blog-suggested-stop" />
                            </div>
                        )}

                        {/* Fechamento logo depois do texto (2026-11-18): no fim da página, abaixo da loja, do anúncio,
                            do autor e do quiz, só ~19% dos leitores chegavam até ele (rolagem ≥75%), embora seja o bloco
                            de recirculação com melhor taxa de clique (~6%). Mantém o experimento por artigo (id par/ímpar). */}
                        {moreRelatedPosts.length > 0 && fechamentoNovo && (
                            <BlogContinuar atual={post} candidatos={moreRelatedPosts} verMaisHref={cat ? `/blog?category=${cat.slug}` : '/blog'} />
                        )}
                        {moreRelatedPosts.length > 0 && !fechamentoNovo && (
                            <div data-bloco="artigo-leia-tambem" className="mt-10 border-t border-border pt-8 pb-8">
                                <div className="mb-5 flex items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
                                    <div className="min-w-0">
                                        <p className="mb-1 font-mono text-[10px] font-black uppercase tracking-[0.16em] text-accent">Continue lendo</p>
                                        <h2 className="min-w-0 wrap-anywhere font-serif text-[clamp(1.6rem,3vw,2.15rem)] font-semibold leading-none tracking-[-0.035em] text-foreground">Leia também<BrandDot /></h2>
                                    </div>
                                    <Link href={cat ? `/blog?category=${cat.slug}` : '/blog'} className="shrink-0 whitespace-nowrap font-mono text-[10px] font-black uppercase tracking-[0.12em] text-accent transition-colors hover:text-accent-strong">Ver mais →</Link>
                                </div>
                                <div className="grid grid-cols-1 border-t border-border px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
                                    {moreRelatedPosts.map((rp, index) => {
                                        const rpImg = getWPImage(rp._embedded, rp.featured_image_url)
                                        const rpTitle = stripHtml(rp.title.rendered)
                                        const rpExcerpt = stripHtml(rp.excerpt?.rendered ?? '').slice(0, 100)
                                        const rpCats = getWPTerms(rp._embedded, 'category')
                                        const rpCat = rpCats[0]
                                        return (
                                            <Link key={rp.id} href={`/blog/${rp.slug}`}
                                                className="group grid min-w-0 grid-cols-[136px_minmax(0,1fr)] gap-4 border-b border-border py-4 sm:grid-cols-[176px_minmax(0,1fr)] lg:grid-cols-1 lg:px-5 lg:py-5 lg:first:pl-0 lg:last:pr-0 lg:not-last:border-r">
                                                <div className="relative aspect-video w-full self-start overflow-hidden bg-surface">
                                                    {rpImg ? (
                                                        <Image src={rpImg.src} alt={rpImg.alt || rpTitle} fill
                                                            className="object-cover"
                                                            sizes="(max-width: 640px) 136px, (max-width: 1024px) 176px, 28vw" />
                                                    ) : (
                                                        <div className="flex h-full w-full items-end border border-border bg-surface p-3" aria-hidden="true">
                                                            <span className="font-serif text-3xl leading-none text-muted/50">{String(index + 1).padStart(2, '0')}</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="min-w-0 self-center lg:self-start">
                                                    {rpCat && (
                                                        <span className="mb-1.5 block font-mono text-[10px] font-black uppercase tracking-[0.14em] text-accent">
                                                            {rpCat.name}
                                                        </span>
                                                    )}
                                                    <span className="line-clamp-3 block text-[15px] font-bold leading-tight text-foreground transition-colors group-hover:text-accent sm:text-[16px]">
                                                        {rpTitle}
                                                    </span>
                                                    {rpExcerpt && (
                                                        <span className="mt-1.5 hidden text-[12px] leading-relaxed text-muted sm:line-clamp-2">
                                                            {rpExcerpt}
                                                        </span>
                                                    )}
                                                </div>
                                            </Link>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Loja do fim abaixo do fechamento: quase nenhum clique em 28 dias (os cliques de produto
                            em artigo vêm do cartão deslizante e da prateleira dentro do texto). */}
                        {/* Começa depois dos três da faixa do meio, que o leitor já viu; os três voltam no fim da fila. */}
                        <ShopRelatedSection bloco="artigo-loja" title={origemLoja ? `Mais de ${origemLoja} na loja` : 'Mais achados do assunto'}
                            products={guiaDeProduto ? shopProducts : [...shopProducts.slice(3), ...shopProducts.slice(0, 3)]} />

                        {ADSENSE.slots.post_suggestion && !structuredModel?.guiaDeProduto && (
                            <div className="mx-4 my-6 sm:mx-6 lg:mx-8">
                                <AdSlotInline
                                    slot={ADSENSE.slots.post_suggestion}
                                    layout="feed"
                                    analyticsPlacement="article_post_suggestion"
                                />
                            </div>
                        )}

                        {/* Author box */}
                        <div id="blog-suggested-stop" className="mt-10 flex items-start gap-4 rounded-md border border-border bg-surface p-5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-foreground text-[15px] font-black text-background">
                                {assinatura.charAt(0)}
                            </div>
                            <div className="min-w-0">
                                <p className="font-mono text-[10px] font-black uppercase tracking-[0.12em] text-muted mb-0.5">Escrito por</p>
                                <p className="font-bold text-foreground text-[14px]">{assinatura}</p>
                                {coluna && <p className="text-[12px] text-muted mt-0.5">Coluna: texto de opinião.</p>}
                                <p className="text-[12px] text-muted mt-0.5">Publicado em {formatDateTime(post.date)}{wasUpdated ? ` · Atualizado em ${formatDateTime(post.modified)}` : ''}</p>
                            </div>
                        </div>

                    </div>

                    {/* ── Sidebar ── */}
                    <aside aria-label="Informações do artigo" className="hidden xl:flex xl:flex-col">
                        {/* Só o índice e o anúncio acompanham a rolagem, sem caixa com rolagem interna; o índice vem primeiro. */}
                        {/* O invólucro `flex-1` é o limite da parte fixa: um sticky só para no fim do seu pai, e com o pai
                            sendo a coluna inteira o anúncio descia por cima da vitrine de achados do rodapé da lateral
                            (até 170px de sobreposição medidos em 1440×900). Com o invólucro, ele para onde o bloco final começa. */}
                        <div className="flex-1">
                        <div className="flex flex-col gap-4" style={{ position: 'sticky', top: 'calc(var(--site-sticky-top, 92px) + var(--section-bar-h, 44px) + 36px + 8px)' }}>
                            {/* O topo fixo do site ocupa ~284px: índice (~210) + 300×250 só cabem com janela de 800px ou mais.
                                Abaixo disso o índice desce e o anúncio fica sozinho na parte fixa. */}
                            {enhancedContent.headings.length > 2 && (
                                <div className="rounded-md border border-border bg-surface p-4 [@media(max-height:799px)]:hidden">
                                    <BlogToc headings={enhancedContent.headings} />
                                </div>
                            )}
                            {ADSENSE.slots.article_sidebar && (
                                <ArticleSidebarAd slot={ADSENSE.slots.article_sidebar} readingMinutes={mins} alturaAlta={1150} />
                            )}
                        </div>
                        </div>
                        <div className="mt-auto flex flex-col gap-4 pt-10">
                            {enhancedContent.headings.length > 2 && (
                                <div className="hidden rounded-md border border-border bg-surface p-4 [@media(max-height:799px)]:block">
                                    <BlogToc headings={enhancedContent.headings} />
                                </div>
                            )}
                            {blocosFinais}
                            <LojaDeslizante product={deslizante} bloco="artigo-loja-deslizante" mensagem="Curtiu a leitura? Achei isso pra você, fã 💗" contexto={`blog:${post.slug}:deslizante`} />
                        </div>
                    </aside>
                    </div>

                {/* Quiz CTA — categoria do artigo */}
                <div className="mt-8">
                    <QuizWidget category={quizCategory} />
                </div>

                </div>
            </div>
        </>
    )
}
