import { urlPublica } from '@/lib/i18n/url-publica'
import { comPt } from '@/lib/i18n/alternates'
import type { Metadata } from 'next'
import { Search, ShoppingBag } from 'lucide-react'
import { getGroupsByIds } from '@/lib/wordpress/groups'
import { stripHtml } from '@/lib/utils'
import { getStoreProductsDaLoja, STORE_LABELS, CATEGORY_LABELS, formatCategory } from '@/lib/wordpress/store'
import { ordenarPrateleira, ordenarCategorias } from '@/lib/wordpress/store-ranking'
import { FAIXAS_DE_PRECO, contarOfertasEQuedas, filtrarLoja, montarHref, temFreteGratis, vendidosDe, type ChaveFiltroLoja, type ParamsLoja } from '@/lib/wordpress/store-filtro'
import { intlLocale } from '@/lib/i18n/format'
import { leituraDePreco, parsePrecoBR, quedaDePreco } from '@/lib/wordpress/store'
import { LojaFaixa, TEMAS_DA_LOJA } from '@/components/loja/LojaFaixa'
import { LojaGrupos } from '@/components/loja/LojaGrupos'
import { LojaParaVoce } from '@/components/loja/LojaParaVoce'
import { LojaBarra } from '@/components/loja/LojaBarra'
import { LojaBeneficios } from '@/components/loja/LojaBeneficios'
import { LojaOfertaDestaque } from '@/components/loja/LojaOfertaDestaque'
import { LojaPorPreco } from '@/components/loja/LojaPorPreco'
import { LojaCategorias } from '@/components/loja/LojaCategorias'
import { StoreCard } from '@/components/ui/StoreCard'
import { getProductLinksMap } from '@/lib/wordpress/productLinks'
import { VitrineVista } from '@/components/ui/VitrineVista'
import { SITE_NAME, baseOG, baseTwitter } from '@/lib/constants/site'
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd'

/** Por categoria na /loja sem filtro: os mais clicados primeiro; o resto fica em "Ver todos" (a página chegava a ~31 mil px no celular). */
const ITENS_POR_CATEGORIA = 12
/** No celular (2 colunas) a categoria abre com 6; os outros 6 só aparecem a partir de `sm`. */
const ITENS_POR_CATEGORIA_CELULAR = 6
/** Grupos na faixa "Por grupo": só quem tem pelo menos este tanto de produto, para a página de destino não ficar rala. */
const MINIMO_POR_GRUPO = 3

const CABECALHO_DE_SECAO = 'mb-4 flex items-center justify-between gap-4'
const TITULO_DE_SECAO = 'text-[20px] font-bold leading-tight tracking-[-0.01em]'
const TITULO_DE_FILTRO = 'mb-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted'
const CONTAGEM = 'text-[11.5px] font-medium text-muted'
const CORES_DE_CATEGORIA = [TEMAS_DA_LOJA.rosa, TEMAS_DA_LOJA.azul, TEMAS_DA_LOJA.verde, TEMAS_DA_LOJA.roxo, TEMAS_DA_LOJA.laranja]
const CORES_DE_PRECO: Record<string, string> = { ate30: TEMAS_DA_LOJA.verde, '30a80': TEMAS_DA_LOJA.azul, '80a200': TEMAS_DA_LOJA.roxo, mais200: TEMAS_DA_LOJA.noite }
const GRADE = 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-4 xl:grid-cols-4'

/** Etiqueta que rola de lado no celular e linha da coluna de filtros no computador. */
const filtro = (ativo: boolean) => `flex shrink-0 items-center justify-between gap-2 whitespace-nowrap border px-3.5 py-2 text-[13px] font-semibold transition-colors lg:rounded-md lg:border-0 lg:px-3 lg:py-1 lg:text-[13.5px] lg:leading-5 ${
    ativo ? 'border-accent text-accent-a11y lg:bg-accent/10 lg:font-bold' : 'border-border-strong text-foreground hover:border-accent/50 hover:text-accent lg:hover:bg-accent/5'
}`

export const metadataLoja: Metadata = {
    title: 'Loja K-Pop',
    description: `Produtos K-Pop, K-Beauty e K-Drama selecionados pelo ${SITE_NAME}: álbuns, lightsticks, photocards, skincare coreana e muito mais.`,
    alternates: comPt({ canonical: urlPublica('/loja') }),
    openGraph: {
        ...baseOG(urlPublica('/loja')),
        title: `Loja K-Pop — ${SITE_NAME}`,
        description: 'Produtos de K-Pop, K-Beauty e K-Drama. Comprar pelo nosso link apoia o site sem custo extra.',
    },
    twitter: { ...baseTwitter() },
}

export type SearchParams = Promise<ParamsLoja>

export async function LojaListagem({ searchParams }: { searchParams: SearchParams }) {
    const sp = await searchParams
    const [allProducts, productLinks] = await Promise.all([getStoreProductsDaLoja(), getProductLinksMap()])

    // Filtrar ocultos
    const products = allProducts.filter(p => !p.acf.is_hidden)

    // Totais dos botões "Ofertas" (desconto real, mesma conta do StoreCard) e "Baixou de preço" (histórico diário)
    const { totalOfertas, totalQuedas } = contarOfertasEQuedas(products)

    // Filtros e ordem escolhidos por quem navega
    const filtered = filtrarLoja(products, sp)

    // Faixa "Por grupo": leva às vitrines /loja/grupo/{slug}, que já existiam sem nenhuma entrada a partir da loja.
    const porGrupo = new Map<number, number>()
    for (const p of products) if (p.acf.related_group) porGrupo.set(p.acf.related_group, (porGrupo.get(p.acf.related_group) ?? 0) + 1)
    const idsDeGrupo = [...porGrupo].filter(([, n]) => n >= MINIMO_POR_GRUPO).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([id]) => id)
    const gruposDaLoja = idsDeGrupo.length > 0
        ? (await getGroupsByIds(idsDeGrupo).catch(() => [])).sort((a, b) => (porGrupo.get(b.id) ?? 0) - (porGrupo.get(a.id) ?? 0))
        : []

    // Destaques (sempre do total, não filtrado)
    const featured = ordenarPrateleira(products.filter(p => p.acf.featured), 'loja:destaques').slice(0, 10)

    // Faixas "Mais vendidos" e "Caiu de preço": só do que a loja mede (vendas e histórico de preço), sem repetir os queridinhos.
    const idsDestaque = new Set(featured.map(p => p.id))
    const maisVendidos = [...products].filter(p => !idsDestaque.has(p.id) && vendidosDe(p) > 0).sort((a, b) => vendidosDe(b) - vendidosDe(a)).slice(0, 10)
    const comQueda = products
        .map(p => ({ p, q: quedaDePreco(p.acf.price, p.acf.price_history) }))
        .filter(x => x.q !== null)
        .sort((a, b) => (b.q?.percentual ?? 0) - (a.q?.percentual ?? 0))
        .slice(0, 10)
        .map(x => x.p)
    // "Bom momento para comprar": preço de hoje abaixo da média de 30 dias ou o mais baixo em um mês ou mais, fora quem já está em "Caiu de preço".
    const idsComQueda = new Set(comQueda.map(p => p.id))
    const bomMomento = products
        .filter(p => !idsComQueda.has(p.id))
        .map(p => ({ p, l: leituraDePreco(p.acf.price, p.acf.price_history) }))
        .filter(x => x.l.abaixoDaMedia !== null || (x.l.menorHaDias ?? 0) >= 30)
        .sort((a, b) => (b.l.abaixoDaMedia?.percentual ?? 0) - (a.l.abaixoDaMedia?.percentual ?? 0))
        .slice(0, 10)
        .map(x => x.p)
    const comFrete = products.filter(temFreteGratis).length
    const comHistorico = products.filter(p => (p.acf.price_history?.length ?? 0) >= 2).length
    const ofertaDestaque = comQueda.find(p => p.acf.image_url && p.acf.affiliate_url) ?? null
    const quadrosDePreco = FAIXAS_DE_PRECO.map(f => {
        const naFaixa = products.filter(p => { const v = parsePrecoBR(p.acf.price); return Number.isFinite(v) && v >= f.min && v < f.max && p.acf.image_url })
        return { chave: f.chave, cor: CORES_DE_PRECO[f.chave] ?? TEMAS_DA_LOJA.noite, rotulo: f.rotulo, total: naFaixa.length, href: montarHref(sp, 'preco', f.chave),
            imagens: ordenarPrateleira(naFaixa, `loja:preco:${f.chave}`).slice(0, 4).map(p => p.acf.image_url as string) }
    })
    const gruposParaFaixa = gruposDaLoja.map(g => ({ id: g.id, slug: g.slug, nome: stripHtml(g.title.rendered), imagem: g.featured_image_url ?? null, produtos: porGrupo.get(g.id) ?? 0 }))

    // Agrupar por categoria para exibição — destaque e desconto primeiro dentro de cada uma
    const byCategory = filtered.reduce<Record<string, typeof filtered>>((acc, p) => {
        const cat = p.acf.category ?? 'outros'
        if (!acc[cat]) acc[cat] = []
        acc[cat].push(p)
        return acc
    }, {})
    for (const cat of Object.keys(byCategory)) byCategory[cat] = ordenarPrateleira(byCategory[cat], `loja:categoria:${cat}`)

    // Contagens para filtros
    const categoryCount = products.reduce<Record<string, number>>((acc, p) => {
        const cat = p.acf.category ?? 'outros'
        acc[cat] = (acc[cat] ?? 0) + 1
        return acc
    }, {})
    const storeCount = products.reduce<Record<string, number>>((acc, p) => {
        const s = p.acf.store ?? 'outro'
        acc[s] = (acc[s] ?? 0) + 1
        return acc
    }, {})

    // Buscas sugeridas: os grupos com mais produtos na loja (dado real da própria loja).
    const buscasPopulares = gruposParaFaixa.slice(0, 6).map(g => g.nome)

    const hasActive = sp.categoria || sp.loja || sp.busca || sp.ofertas === '1' || sp.queda === '1' || !!sp.ordem || sp.frete === '1' || !!sp.preco

    const setParam = (key: ChaveFiltroLoja, value: string) => montarHref(sp, key, value)

    const categoriasDaLoja = Object.entries(categoryCount).sort((a, b) => b[1] - a[1]).map(([cat, total]) => ({
        chave: cat, rotulo: formatCategory(cat), total, ativa: sp.categoria === cat, href: setParam('categoria', sp.categoria === cat ? '' : cat),
        imagem: ordenarPrateleira(products.filter(p => (p.acf.category ?? 'outros') === cat && p.acf.image_url), `loja:cat-capa:${cat}`)[0]?.acf.image_url ?? null,
    }))


    return (
        <>
            <BreadcrumbJsonLd items={[{ name: 'Loja', path: '/loja' }]} />
        <main className="min-h-dvh bg-surface pb-20">
            {/* Topo enxuto: título, busca e uma linha de aviso; os produtos começam logo abaixo. */}
            <section className="border-b border-border bg-background">
                <div className="page-wrap flex flex-col gap-3 pb-4 pt-5 sm:pt-6 lg:flex-row lg:items-center lg:gap-8">
                    <h1 className="shrink-0 font-[family-name:var(--font-playfair)] text-[34px] font-bold leading-none sm:text-[44px]">
                        Loja<span className="text-accent">.</span>
                        <span className="ml-3 font-sans text-[13px] font-semibold text-muted">{products.length} produtos</span>
                    </h1>
                <div className="min-w-0 lg:max-w-2xl lg:flex-1">
                    <form role="search" className="flex h-[52px] items-center rounded-md border-2 border-foreground bg-background pl-4 pr-1 transition-colors focus-within:border-accent-a11y">
                        <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden />
                        {sp.categoria && <input type="hidden" name="categoria" value={sp.categoria} />}
                    {sp.loja && <input type="hidden" name="loja" value={sp.loja} />}
                    {sp.ofertas === '1' && <input type="hidden" name="ofertas" value="1" />}
                    {sp.queda === '1' && <input type="hidden" name="queda" value="1" />}
                    {sp.ordem && <input type="hidden" name="ordem" value={sp.ordem} />}
                    {sp.frete === '1' && <input type="hidden" name="frete" value="1" />}
                    {sp.preco && <input type="hidden" name="preco" value={sp.preco} />}
                        <input name="busca" type="search" aria-label="Buscar na loja" defaultValue={sp.busca ?? ''} placeholder="Busque por grupo, álbum, photocard ou skincare"
                            className="h-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-3 text-[15px] shadow-none ring-0 text-foreground placeholder:text-muted focus:outline-hidden" />
                        {hasActive && (
                            <a href="/pt/loja" className="mr-1.5 flex h-9 shrink-0 items-center rounded-md px-3 text-[13px] font-semibold text-muted transition-colors hover:bg-surface hover:text-accent-a11y">Limpar</a>
                        )}
                        <button type="submit" className="h-10 shrink-0 rounded-sm bg-accent-a11y px-6 text-[13px] font-bold uppercase tracking-[0.08em] text-white transition hover:brightness-110">Buscar</button>
                    </form>
                    {buscasPopulares.length > 0 && (
                        <p className="no-scrollbar mt-2 flex items-center gap-2 overflow-x-auto whitespace-nowrap text-[12px] text-muted">
                            <span className="shrink-0 font-semibold">Mais procurados:</span>
                            {buscasPopulares.map(n => (
                                <a key={n} href={`/pt/loja?busca=${encodeURIComponent(n)}`} className="shrink-0 rounded-sm border border-border bg-background px-2.5 py-0.5 font-semibold text-foreground-subtle transition-colors hover:border-accent-a11y hover:text-accent-a11y">{n}</a>
                            ))}
                        </p>
                    )}
                </div>
                    <p className="text-[11.5px] leading-snug text-foreground-subtle lg:ml-auto lg:max-w-64 lg:text-right">
                        Links de afiliado: o {SITE_NAME} pode receber uma comissão, sem custo extra para você.
                    </p>
                </div>
            </section>

            <div className="page-wrap py-5 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-6 lg:py-7">
                <aside aria-label="Filtros" className="hidden lg:block lg:rounded-md lg:border lg:border-border lg:bg-background lg:px-4 lg:py-3 lg:sticky lg:top-[60px] lg:block lg:max-h-[calc(100dvh-72px)] lg:space-y-2 lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-width:thin]">
                    <div className="sticky top-0 z-20 -mx-4 border-y border-border bg-background px-4 py-2.5 lg:static lg:mx-0 lg:border-0 lg:px-0 lg:pb-0 lg:pt-2.5">
                        <p className={`${TITULO_DE_FILTRO} hidden lg:block`}>Categorias</p>
                        <div className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col lg:gap-0" role="group" aria-label="Categorias">
                            <a href={setParam('categoria', '')} className={filtro(!sp.categoria)}>Todos</a>
                            {totalOfertas > 0 && (
                                <a href={setParam('ofertas', sp.ofertas === '1' ? '' : '1')} className={filtro(sp.ofertas === '1')}>
                                    <span>Ofertas</span><span className={CONTAGEM}>{totalOfertas}</span>
                                </a>
                            )}
                            {totalQuedas > 0 && (
                                <a href={setParam('queda', sp.queda === '1' ? '' : '1')} className={filtro(sp.queda === '1')}>
                                    <span>Baixou de preço</span><span className={CONTAGEM}>{totalQuedas}</span>
                                </a>
                            )}
                            {Object.entries(categoryCount)
                                .sort((a, b) => (CATEGORY_LABELS[a[0]] ?? a[0]).localeCompare(CATEGORY_LABELS[b[0]] ?? b[0], intlLocale()))
                                .map(([cat, count]) => (
                                    <a key={cat} href={setParam('categoria', cat)} className={filtro(sp.categoria === cat)}>
                                        <span>{formatCategory(cat)}</span><span className={CONTAGEM}>{count}</span>
                                    </a>
                                ))}
                        </div>
                    </div>

                    <div className="mt-3 lg:mt-0">
                        <p className={TITULO_DE_FILTRO}>Loja</p>
                        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:gap-0 lg:px-0" role="group" aria-label="Loja">
                            <a href={setParam('loja', '')} className={filtro(!sp.loja)}>Todas</a>
                            {Object.entries(storeCount)
                                .sort((a, b) => (STORE_LABELS[a[0]] ?? a[0]).localeCompare(STORE_LABELS[b[0]] ?? b[0], intlLocale()))
                                .map(([loja, count]) => (
                                    <a key={loja} href={setParam('loja', loja)} className={filtro(sp.loja === loja)}>
                                        <span>{STORE_LABELS[loja] ?? loja}</span><span className={CONTAGEM}>{count}</span>
                                    </a>
                                ))}
                        </div>
                    </div>
                </aside>


                <div className="mt-5 min-w-0 space-y-5 lg:mt-0 lg:space-y-6">
                    {products.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted">
                            <ShoppingBag className="h-12 w-12 opacity-20" />
                            <p className="text-sm">Em breve: produtos selecionados chegando.</p>
                        </div>
                    ) : (
                        <>
                            {!hasActive && <LojaBeneficios comFrete={comFrete} comHistorico={comHistorico} />}
                            <LojaCategorias categorias={categoriasDaLoja} todosHref={setParam('categoria', '')} todasAtiva={!sp.categoria} />
                            <LojaBarra sp={sp} total={filtered.length} />

                            {/* Vitrines — só quando não há filtro ativo */}
                            {!hasActive && (
                                <>
                                    {ofertaDestaque && <LojaOfertaDestaque product={ofertaDestaque} />}
                                    <LojaFaixa titulo="Os queridinhos" subtitulo="Em destaque na loja agora" produtos={featured} contexto="loja:destaques" productLinks={productLinks} tema="rosa" />
                                    {/* Abaixo da primeira vitrine: as faixas pessoais entram depois do carregamento e não empurram o que já está na tela. */}
                                    <LojaParaVoce />
                                    <LojaFaixa titulo="Mais vendidos" subtitulo="Os que mais saem na Shopee e no Mercado Livre" produtos={maisVendidos} contexto="loja:mais-vendidos" tema="laranja" marca="posicao" forte
                                        productLinks={productLinks} href={setParam('ordem', 'vendidos')} verTudo="Ver todos" />
                                    <LojaGrupos grupos={gruposParaFaixa} />
                                    <LojaFaixa titulo="Caiu de preço" subtitulo="Ficaram mais baratos que nos últimos 30 dias" produtos={comQueda} contexto="loja:queda" tema="vermelho" forte
                                        productLinks={productLinks} href={setParam('queda', '1')} verTudo="Ver todos" />
                                    <LojaPorPreco quadros={quadrosDePreco} />
                                    {bomMomento.length >= 4 && (
                                        <LojaFaixa titulo="Bom momento para comprar" subtitulo="Preço de hoje abaixo da média dos últimos 30 dias" produtos={bomMomento} contexto="loja:bom-momento" productLinks={productLinks} tema="noite" forte />
                                    )}
                                </>
                            )}

                            {/* Resultado filtrado sem agrupamento */}
                            {hasActive ? (
                                filtered.length === 0 ? (
                                    <p className="py-16 text-center text-sm text-muted">Não achamos nada com esse nome. Tente o nome do grupo.</p>
                                ) : (
                                    <section className="rounded-md border border-border border-t-2 border-t-foreground bg-background p-4 sm:p-5">
                                        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                                            <p className="text-[12px] text-muted">{filtered.length} produto{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}</p>
                                        </div>
                                        <VitrineVista contexto="loja:filtro" produtoIds={filtered.slice(0, 8).map(p => p.id)} className={GRADE}>
                                            {filtered.map((p, i) => <StoreCard key={p.id} product={p} vitrine posicao={i + 1} contexto="loja:filtro" link={productLinks.get(p.id)} />)}
                                        </VitrineVista>
                                    </section>
                                )
                            ) : (
                                /* Agrupado por categoria */
                                ordenarCategorias(byCategory).map(cat => [cat, byCategory[cat]] as const).map(([cat, items], idx) => {
                                    const cor = CORES_DE_CATEGORIA[idx % CORES_DE_CATEGORIA.length]
                                    return (
                                    <section key={cat} id={`categoria-${cat}`} style={{ borderTopColor: cor }} className="rounded-md border border-border border-t-4 bg-background p-4 sm:p-5">
                                        <div className={CABECALHO_DE_SECAO}>
                                            <h2 className={TITULO_DE_SECAO}><span className="mr-2 inline-block h-3 w-3 align-[-1px]" style={{ backgroundColor: cor }} aria-hidden />{formatCategory(cat)}</h2>
                                            {items.length > ITENS_POR_CATEGORIA ? (
                                                <a href={setParam('categoria', cat)} className="hidden shrink-0 whitespace-nowrap rounded-sm border border-accent-a11y/40 bg-background px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] font-bold text-accent-a11y transition-colors hover:bg-accent-a11y hover:text-white lg:block">
                                                    Ver todos os {items.length} →
                                                </a>
                                            ) : (
                                                <span className="text-[12px] font-semibold text-muted">{items.length} produto{items.length !== 1 ? 's' : ''}</span>
                                            )}
                                        </div>
                                        <VitrineVista contexto={`loja:categoria:${cat}`} produtoIds={items.slice(0, 8).map(p => p.id)} className={GRADE}>
                                            {items.slice(0, ITENS_POR_CATEGORIA).map((p, i) => <div key={p.id} className={`[&>*]:h-full ${i >= ITENS_POR_CATEGORIA_CELULAR ? 'max-sm:hidden' : ''}`}><StoreCard product={p} vitrine posicao={i + 1} contexto={`loja:categoria:${cat}`} link={productLinks.get(p.id)} /></div>)}
                                        </VitrineVista>
                                        {items.length > ITENS_POR_CATEGORIA_CELULAR && (
                                            <a href={setParam('categoria', cat)}
                                                className={`mt-4 h-11 ${items.length > ITENS_POR_CATEGORIA ? 'flex lg:hidden' : 'flex sm:hidden'} items-center justify-center rounded-full border border-border-strong text-[13px] font-bold text-foreground transition-colors hover:border-accent hover:text-accent`}>
                                                Ver todos os {items.length} de {formatCategory(cat)} →
                                            </a>
                                        )}
                                    </section>
                                 )
                                })
                            )}
                        </>
                    )}
                </div>
            </div>
        </main>
        </>
    )
}
