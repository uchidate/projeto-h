import { urlPublica } from '@/lib/i18n/url-publica'
import Link from '@/components/i18n/LocalizedLink'
import type { ReactNode } from 'react'
import { QuizWidget } from '@/components/quiz/QuizWidget'
import { QuizEmbedLoader } from '@/components/blog/QuizEmbedLoader'
import type { QuizCategory } from '@/lib/wordpress/quiz'
import { quizCategoryFromBlog } from '@/lib/quiz/categoryMeta'
import type { WPPost } from '@/lib/wordpress/types'
import { getWPImage, getWPTerms, stripHtml, readingTime } from '@/lib/utils'
import { assinaturaDoPost, ehColuna } from '@/lib/blog/assinaturas'
import { catStyleTema as catStyle } from '@/lib/blog/catStyle'
import { splitContentForAd, splitContentForAds } from '@/lib/utils/injectAd'
import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import { BlogReadingProgress } from '@/components/blog/BlogReadingProgress'
import { BlogToc } from '@/components/blog/BlogToc'
import { AgendaViva } from '@/components/blog/AgendaViva'
import { BlogEntityCard, type EntidadeDoCard } from '@/components/blog/BlogEntityCard'
import { BlogPerfilPrincipal } from '@/components/blog/BlogPerfilPrincipal'
import { RegistrarVisita } from '@/components/artists/lista/RegistrarVisita'
import { BlogBackToTop } from '@/components/blog/BlogBackToTop'
import { BlogSuggestedNext } from '@/components/blog/BlogSuggestedNext'
import { ShopRelatedSection } from '@/components/loja/ShopRelatedSection'
import { LojaEmLinha } from '@/components/loja/LojaEmLinha'
import type { StoreProduct } from '@/lib/wordpress/store'
import { BlogContinuar } from '@/components/blog/BlogContinuar'
import { BlogTextShare } from '@/components/blog/BlogTextShare'
import { BlogMobileReadMore } from '@/components/blog/BlogMobileReadMore'
import { BlogDaysUntil } from '@/components/blog/BlogDaysUntil'
import { ExploreTambem } from './ExploreTambem'
import { TemasDoArtigo } from './TemasDoArtigo'
import { CompartilharArtigo } from './CompartilharArtigo'
import { CaixaDoAutor } from './CaixaDoAutor'
import { LeiaTambem } from './LeiaTambem'
import { buildArticleModel, POSICAO_LOJA_MEIO } from '@/lib/blog/articleModel'
import { GutenbergArticleRenderer } from '@/components/blog/GutenbergArticleRenderer'
import { buildRelatedPreviewMap, enhanceArticleHtml } from '@/lib/blog/htmlDoArtigo'

import { CabecalhoDesktopDoPost } from './post/CabecalhoDesktopDoPost'
import { CabecalhoMobileDoPost } from './post/CabecalhoMobileDoPost'
import { DadosEstruturadosDoPost } from './post/DadosEstruturadosDoPost'
import { ImagemDesktopDoPost } from './post/ImagemDesktopDoPost'
import { BarraLateralDoArtigo } from './post/BarraLateralDoArtigo'
import { BlocosDoFim } from './post/BlocosDoFim'

interface Props {
    post: WPPost
    relatedPosts?: WPPost[]
    shopProducts?: StoreProduct[]
    /** Grupo/artista de onde vem a maior parte de `shopProducts` (null: escolhidos pelo assunto do texto). */
    origemLoja?: string | null
    /** Produtos escolhidos pelo redator dentro do texto (bloco `product`). */
    produtosNoTexto?: StoreProduct[]
    /** Datas de shows ligadas ao artigo (agenda do fã), montadas no servidor. */
    agenda?: ReactNode
}

export function BlogPostPage({ post, relatedPosts = [], shopProducts: shopProductsDaPagina = [], origemLoja = null, produtosNoTexto = [], agenda = null }: Props) {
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
    const postUrl = urlPublica(`/blog/${post.slug}`)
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
        ? <LojaEmLinha bloco="artigo-loja-meio" products={shopProducts} title={origemLoja ? `Achados de ${origemLoja}` : 'Sobre o que você leu'} contexto={`blog:${post.slug}:meio`} />
        : null
    const deslizante = shopProducts[3] ?? shopProducts[0]
    // Experimento: metade dos artigos (id par) recebe o fechamento novo, a outra metade
    // mantém o "Leia também". Por artigo e não por visitante: sem cookie e sem risco de
    // hidratação divergente numa página ISR. Cada bloco tem `data-bloco` próprio, então
    // exibição e clique dão a taxa de clique de cada um.
    const fechamentoNovo = post.id % 2 === 0

    const blocosFinais = <BlocosDoFim shopProducts={shopProducts} categories={categories} slug={post.slug} />

    return (
        <>
            <div hidden data-variante="artigo-b" />
            <RegistrarVisita item={{ slug: post.slug, nome: title, foto: image?.src ?? null, papel: categories[0]?.name ?? null, tipo: 'artigo', ...(categories[0] ? { categoria: categories[0].slug } : {}) }} />
            <DadosEstruturadosDoPost post={post} title={title} summary={summary} postUrl={postUrl} coluna={coluna} isNewsPost={isNewsPost} image={image} articleSection={articleSection} tags={tags} />
            <BlogBackToTop />
            <BlogTextShare shareUrl={postUrl} />
            <BlogDaysUntil />
            <BlogReadingProgress
                headings={enhancedContent.headings}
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
            <CabecalhoMobileDoPost post={post} cat={cat} cs={cs} title={title} summary={summary} coluna={coluna} assinatura={assinatura} wasUpdated={wasUpdated} mins={mins}
                image={image} primaryGroupColor={primaryGroupColor} creditoCapaHtml={structuredModel?.creditoCapaHtml} />

            <div className="page-wrap py-0 sm:py-5 lg:py-6">
                <div className="oc-article-shell sm:border sm:border-border bg-background">
                    <nav aria-label="Caminho de navegação" className="hidden border-b border-border px-4 py-2 sm:block sm:px-6 lg:px-8">
                        <ol className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted">
                            <li><Link href="/" className="transition-colors hover:text-foreground">Início</Link></li>
                            <li className="text-muted/50">/</li>
                            <li><Link href="/blog" className="transition-colors hover:text-foreground">Notícias</Link></li>
                            <li className="text-muted/50">/</li>
                            <li className="truncate sm:overflow-visible sm:whitespace-normal text-foreground">{title}</li>
                        </ol>
                    </nav>


                    {/* Cabeçalho ocupa a largura editorial inteira; a sidebar começa abaixo. */}
                    <CabecalhoDesktopDoPost post={post} cat={cat} cs={cs} title={title} summary={summary} coluna={coluna} assinatura={assinatura} wasUpdated={wasUpdated} mins={mins} postUrl={postUrl} />

                    <div className="grid grid-cols-1 gap-10 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:pb-8 lg:pt-0 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-stretch xl:gap-10">

                    {/* ── Coluna principal ── */}
                    <div className="min-w-0">
                        {/* Desktop image — depois da autoria, antes do conteúdo */}
                        {image && <ImagemDesktopDoPost image={image} title={title} primaryGroupColor={primaryGroupColor} creditoCapaHtml={structuredModel?.creditoCapaHtml} />}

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
                            <div className="mb-7 rounded-xl border border-border bg-surface p-4 xl:hidden">
                                <BlogToc headings={enhancedContent.headings} minutos={mins} />
                            </div>
                        )}

                        <AgendaViva />

                        {/* Article content */}
                        <article
                            className="wp-article-content oc-article-reading-column w-full [&_[id]]:scroll-mt-[calc(var(--site-sticky-top,92px)+var(--section-bar-h,44px)+20px)]"
                            style={primaryGroupColor ? { '--color-accent': primaryGroupColor } as React.CSSProperties : undefined}
                        >
                            <BlogMobileReadMore slug={post.slug}>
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
                                                {i === Math.max(1, Math.floor(contentSegments.length * POSICAO_LOJA_MEIO)) && contentSegments.length >= 4 && lojaMeio && <div className="my-8">{lojaMeio}</div>}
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

                                {/* Próxima matéria: logo no fim do texto, antes dos demais blocos, com ou sem cartão de perfil. */}
                                {relatedPosts[0] && (
                                    <div data-bloco="artigo-sugerido" className="mt-10">
                                        {/* A LISTA, não o primeiro: a escolha pula o que este visitante já leu, e isso só o navegador sabe. */}
                                        <BlogSuggestedNext candidatos={relatedPosts} atual={post} />
                                    </div>
                                )}

                                {agenda}

                                {/* Tags / Explorar por tema */}
                                <TemasDoArtigo tags={tags} />

                                {/* Entidades relacionadas / Explore também */}
                                <ExploreTambem entities={post.related_entities} />

                                {/* CTA compartilhamento */}
                                <CompartilharArtigo postId={post.id} postUrl={postUrl} title={title} />
                            </BlogMobileReadMore>
                        </article>

                        {/* Perfil de quem a matéria cita */}
                        {perfilPrincipal && (
                            <div className="mx-4 mt-6 mb-4 sm:mx-6 sm:mt-8 lg:mx-8">
                                <BlogPerfilPrincipal entidade={perfilPrincipal} color={primaryGroupColor} />
                            </div>
                        )}
                        {/* Fechamento logo depois do texto (2026-11-18): no fim da página, abaixo da loja, do anúncio,
                            do autor e do quiz, só ~19% dos leitores chegavam até ele (rolagem ≥75%), embora seja o bloco
                            de recirculação com melhor taxa de clique (~6%). Mantém o experimento por artigo (id par/ímpar). */}
                        {moreRelatedPosts.length > 0 && fechamentoNovo && (
                            <BlogContinuar atual={post} candidatos={moreRelatedPosts} verMaisHref={cat ? `/blog?category=${cat.slug}` : '/blog'} />
                        )}
                        {moreRelatedPosts.length > 0 && !fechamentoNovo && (
                            <LeiaTambem posts={moreRelatedPosts} categoriaSlug={cat?.slug} />
                        )}

                        {/* Loja do fim abaixo do fechamento: quase nenhum clique em 28 dias (os cliques de produto
                            em artigo vêm do cartão deslizante e da prateleira dentro do texto). */}
                        {/* Começa depois dos três da faixa do meio, que o leitor já viu; os três voltam no fim da fila. */}
                        <ShopRelatedSection bloco="artigo-loja" title={origemLoja ? `Mais de ${origemLoja} na loja` : 'Mais do mesmo assunto'}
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
                        <CaixaDoAutor assinatura={assinatura} coluna={coluna} date={post.date} modified={post.modified} wasUpdated={wasUpdated} />

                    </div>

                    {/* ── Sidebar ── */}
                    <BarraLateralDoArtigo headings={enhancedContent.headings} mins={mins} blocosFinais={blocosFinais} deslizante={deslizante} slug={post.slug} />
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
