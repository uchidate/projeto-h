import { HtmlDoWordPress } from '@/components/ui/HtmlDoWordPress'
import type { ReactNode } from 'react'
import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import { indiceEmLimiteDeSecao, POSICAO_LOJA_MEIO, type ArticleModel } from '@/lib/blog/articleModel'
import { ProdutosNoArtigo, type ProdutoDoTexto } from '@/components/blog/ProdutoNoArtigo'
import { BLOCK_ALT_PREFIX } from '@/lib/constants/identidade.mjs'
import type { StoreProduct } from '@/lib/wordpress/store'
import { CompartilharFaixa } from '@/components/blog/CompartilharFaixa'
import { IndiceDeFaixas, type FaixaDoIndice } from '@/components/blog/IndiceDeFaixas'
import { stripHtml } from '@/lib/utils'
import { EmbedsSobDemanda } from '@/components/blog/EmbedsSobDemanda'
import { EmbedsSociais } from '@/components/blog/EmbedsSociais'
import { adiarEmbedsSpotify } from '@/lib/blog/embedsSobDemanda'

// Aceita o nome atual e o novo (`hallyuhub/product`) durante a troca de prefixo; o antigo sai na fase 4.
const BLOCOS_PRODUTO = new Set([`${BLOCK_ALT_PREFIX}/product`, 'hallyuhub/product'])

/** Texto da legenda do bloco de produto (o `<p class="oc-product__caption">` salvo pelo editor). */
function legendaDoBloco(html: string) {
    return html.match(/<p[^>]*oc-product__caption[^>]*>([\s\S]*?)<\/p>/i)?.[1]?.trim() || undefined
}

const CLASSE_FAIXA = 'oc-track'

/** Faixas de álbum: blocos `group` com a classe `oc-track` e âncora própria; o rótulo é o primeiro título do bloco. */
function faixasDoIndice(blocks: ArticleModel['blocks']): FaixaDoIndice[] {
    const faixas: FaixaDoIndice[] = []
    for (const b of blocks) {
        if (b.name !== 'core/group' || !String(b.attrs.className ?? '').split(/\s+/).includes(CLASSE_FAIXA)) continue
        const titulo = b.html.match(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/i)?.[1]
        if (titulo) faixas.push({ id: b.id, titulo: stripHtml(titulo).replace(/"|&quot;|“|”/g, '') })
    }
    return faixas
}

/** `cardGrupo` entra logo depois do 2º bloco (a abertura); em texto de um bloco só, vai ao fim do corpo. */
/** `sugestaoMeio` entra após ~40% dos blocos, em artigo com pelo menos 8; nunca antes do 3º bloco. */
export function GutenbergArticleRenderer({ model, cardGrupo, sugestaoMeio, lojaMeio, produtos, contextoProduto = 'artigo' }: { model: ArticleModel; cardGrupo?: ReactNode; sugestaoMeio?: ReactNode; lojaMeio?: ReactNode; produtos?: Map<number, StoreProduct>; contextoProduto?: string }) {
    const idMeio = sugestaoMeio && model.blocks.length >= 8
        ? model.blocks[indiceEmLimiteDeSecao(model.blocks, Math.max(2, Math.floor(model.blocks.length * 0.4)))]?.id
        : undefined
    // Faixa de loja em ~30% do texto (artigo com 10+ blocos), depois do card de perfis (2º bloco) e antes da
    // sugestão de leitura (40%). Experimento de posição: ver POSICAO_LOJA_MEIO.
    const idLoja = lojaMeio && model.blocks.length >= 10
        ? model.blocks[indiceEmLimiteDeSecao(model.blocks, Math.max(4, Math.floor(model.blocks.length * POSICAO_LOJA_MEIO)), 6, /^(Refer[êe]ncias|References|Referencias)$/i)]?.id
        : undefined
    // Logo depois da abertura (2º bloco): 49% dos leitores passam de 25% da página e só 3% chegam ao fim.
    const primeiraQuebra = cardGrupo
        ? model.blocks[Math.min(1, model.blocks.length - 1)]?.id
        : undefined
    // Produtos em sequência saem juntos, numa prateleira; o primeiro bloco da sequência a desenha e os demais ficam vazios.
    const prateleiras = new Map<string, ProdutoDoTexto[]>()
    let atual: ProdutoDoTexto[] | null = null
    for (const b of model.blocks) {
        if (!BLOCOS_PRODUTO.has(b.name)) { atual = null; continue }
        // Produto oculto, removido ou sem link some do texto em vez de deixar um buraco.
        const produto = produtos?.get(Number(b.attrs.productId))
        if (!atual) { atual = []; prateleiras.set(b.id, atual) }
        if (produto) atual.push({ produto, legendaHtml: legendaDoBloco(b.html) })
    }
    // Player do álbum inteiro (o das faixas é `/embed/track/`): fica à mão no celular enquanto o fã lê as faixas.
    const idPlayerDoAlbum = model.blocks.find(b => b.name.endsWith('/spotify') && String(b.attrs.url ?? '').includes('/embed/album/'))?.id
    const faixas = faixasDoIndice(model.blocks)
    const faixaDoBloco = (id: string) => faixas.find(f => f.id === id)
    const idPrimeiraFaixa = faixas.length >= 3 ? faixas[0].id : undefined
    return (
        <div className={`prose dark:prose-invert max-w-none ${model.guiaDeProduto ? '' : 'sm:[&_p]:text-justify'}`} data-article-model-version={model.version}>
            <EmbedsSobDemanda />
            <EmbedsSociais />
            {model.blocks.map((block) => (
                <div
                    key={block.id}
                    id={block.name === 'core/heading' && !/\sid=/.test(block.html) ? block.id : block.id === idPlayerDoAlbum ? block.id : undefined}
                    data-article-block={block.name}
                >
                    {block.id === idPrimeiraFaixa && <IndiceDeFaixas faixas={faixas} idPlayerDoAlbum={faixas.length >= 3 ? idPlayerDoAlbum : undefined} />}
                    {BLOCOS_PRODUTO.has(block.name)
                        ? (prateleiras.get(block.id)?.length ? <ProdutosNoArtigo itens={prateleiras.get(block.id)!} contexto={contextoProduto} /> : null)
                        : faixaDoBloco(block.id)
                            ? (
                                <div className="relative flow-root">
                                    <HtmlDoWordPress html={adiarEmbedsSpotify(block.html)} />
                                    <CompartilharFaixa id={block.id} titulo={faixaDoBloco(block.id)!.titulo} />
                                </div>
                            )
                            : <HtmlDoWordPress html={adiarEmbedsSpotify(block.html)} />}
                    {block.id === primeiraQuebra && cardGrupo}
                    {block.id === idMeio && sugestaoMeio}
                    {block.id === idLoja && <div className="not-prose my-8">{lojaMeio}</div>}
                    {block.id === model.adAberturaCelular && ADSENSE.slots.leaderboard && (
                        <div className="not-prose my-8 sm:hidden">
                            <AdSlotInline slot={ADSENSE.slots.leaderboard} layout="leaderboard" analyticsPlacement="article_abertura_celular" mediaQuery="(max-width: 639px)" />
                        </div>
                    )}
                    {model.adBreakAfter.has(block.id) && ADSENSE.slots.inline && (
                        <div className="not-prose my-8"><AdSlotInline slot={ADSENSE.slots.inline} layout="content" analyticsPlacement="article_body" /></div>
                    )}
                </div>
            ))}
        </div>
    )
}
