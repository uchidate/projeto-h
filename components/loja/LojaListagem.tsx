import { urlPublica } from '@/lib/i18n/url-publica'
import { comPt } from '@/lib/i18n/alternates'
import type { Metadata } from 'next'
import { ShoppingBag } from 'lucide-react'
import { getGroupsByIds } from '@/lib/wordpress/groups'
import { stripHtml } from '@/lib/utils'
import { getStoreProductsDaLoja, formatCategory } from '@/lib/wordpress/store'
import { ordenarPrateleira, ordenarCategorias } from '@/lib/wordpress/store-ranking'
import { FAIXAS_DE_PRECO, contarOfertasEQuedas, filtrarLoja, montarHref, temFreteGratis, vendidosDe, type ChaveFiltroLoja, type ParamsLoja } from '@/lib/wordpress/store-filtro'
import { leituraDePreco, parsePrecoBR, quedaDePreco } from '@/lib/wordpress/store'
import { LojaFaixa, TEMAS_DA_LOJA } from '@/components/loja/LojaFaixa'
import { LojaGrupos } from '@/components/loja/LojaGrupos'
import { LojaParaVoce } from '@/components/loja/LojaParaVoce'
import { LojaBarra } from '@/components/loja/LojaBarra'
import { LojaBeneficios } from '@/components/loja/LojaBeneficios'
import { LojaOfertaDestaque } from '@/components/loja/LojaOfertaDestaque'
import { LojaPorPreco } from '@/components/loja/LojaPorPreco'
import { LojaCategorias } from '@/components/loja/LojaCategorias'
import { getProductLinksMap } from '@/lib/wordpress/productLinks'
import { SITE_NAME, baseOG, baseTwitter } from '@/lib/constants/site'
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd'
import { MINIMO_POR_GRUPO, CORES_DE_CATEGORIA, CORES_DE_PRECO } from './listagem/comum'
import { FiltrosDaLoja } from './listagem/FiltrosDaLoja'
import { ResultadoFiltrado } from './listagem/ResultadoFiltrado'
import { SecaoDaCategoria } from './listagem/SecaoDaCategoria'
import { TopoDaLoja } from './listagem/TopoDaLoja'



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
            <TopoDaLoja sp={sp} totalProdutos={products.length} hasActive={!!hasActive} buscasPopulares={buscasPopulares} />

            <div className="page-wrap py-5 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-6 lg:py-7">
                <FiltrosDaLoja sp={sp} totalOfertas={totalOfertas} totalQuedas={totalQuedas} categoryCount={categoryCount} storeCount={storeCount} setParam={setParam} />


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
                                    <ResultadoFiltrado filtered={filtered} productLinks={productLinks} />
                                )
                            ) : (
                                /* Agrupado por categoria */
                                ordenarCategorias(byCategory).map(cat => [cat, byCategory[cat]] as const).map(([cat, items], idx) => (
                                    <SecaoDaCategoria key={cat} cat={cat} items={items} cor={CORES_DE_CATEGORIA[idx % CORES_DE_CATEGORIA.length]} hrefDaCategoria={setParam('categoria', cat)} productLinks={productLinks} />
                                ))
                            )}
                        </>
                    )}
                </div>
            </div>
        </main>
        </>
    )
}
