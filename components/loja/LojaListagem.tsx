import { intlLocale } from '@/lib/i18n/format'
import type { Metadata } from 'next'
import { ShoppingBag } from 'lucide-react'
import { getGroupsByIds } from '@/lib/wordpress/groups'
import { stripHtml } from '@/lib/utils'
import Link from '@/components/i18n/LocalizedLink'
import { getStoreProductsDaLoja, STORE_LABELS, CATEGORY_LABELS, formatCategory } from '@/lib/wordpress/store'
import { ordenarPrateleira, ordenarCategorias } from '@/lib/wordpress/store-ranking'
import { contarOfertasEQuedas, filtrarLoja, montarHref, type ChaveFiltroLoja, type ParamsLoja } from '@/lib/wordpress/store-filtro'
import { StoreCard } from '@/components/ui/StoreCard'
import { getProductLinksMap } from '@/lib/wordpress/productLinks'
import { VitrineVista } from '@/components/ui/VitrineVista'
import { SITE_URL, SITE_NAME, baseOG, baseTwitter } from '@/lib/constants/site'
import { PageBreadcrumb } from '@/components/seo/PageBreadcrumb'

/** Por categoria na /loja sem filtro: os mais clicados primeiro; o resto fica em "Ver todos" (a página chegava a ~31 mil px no celular). */
const ITENS_POR_CATEGORIA = 12
/** No celular (2 colunas) a categoria abre com 6; os outros 6 só aparecem a partir de `sm`. */
const ITENS_POR_CATEGORIA_CELULAR = 6
/** Grupos à vista na coluna do computador; os demais abrem no "+ N grupos". */
const GRUPOS_A_VISTA = 5
/** Grupos na faixa "Por grupo": só quem tem pelo menos este tanto de produto, para a página de destino não ficar rala. */
const MINIMO_POR_GRUPO = 3

const TITULO_DE_FILTRO = 'mb-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted'
const CONTAGEM = 'text-[11.5px] font-medium text-muted'
const CABECALHO_DE_SECAO = 'mb-4 flex items-baseline justify-between gap-4 border-t-2 border-foreground pt-2.5'
const TITULO_DE_SECAO = 'font-[family-name:var(--font-playfair)] text-[22px] font-semibold'
const GRADE = 'grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 lg:gap-4'

/** Etiqueta que rola de lado no celular e linha da coluna de filtros no computador. */
const filtro = (ativo: boolean) => `flex shrink-0 items-center justify-between gap-2 whitespace-nowrap border px-3.5 py-2 text-[13px] font-semibold transition-colors lg:rounded-lg lg:border-0 lg:px-2.5 lg:py-0.5 lg:text-[13.5px] lg:leading-5 ${
    ativo ? 'border-accent text-accent-a11y lg:bg-accent/10 lg:font-bold' : 'border-border-strong text-foreground hover:border-accent/50 hover:text-accent lg:hover:bg-accent/5'
}`

export const metadataLoja: Metadata = {
    title: 'Loja K-Pop',
    description: `Produtos K-Pop, K-Beauty e K-Drama selecionados pelo ${SITE_NAME}: álbuns, lightsticks, photocards, skincare coreana e muito mais.`,
    alternates: { canonical: `${SITE_URL}/loja` },
    openGraph: {
        ...baseOG(`${SITE_URL}/loja`),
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
    const featured = ordenarPrateleira(products.filter(p => p.acf.featured), 'loja:destaques').slice(0, 8)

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

    const hasActive = sp.categoria || sp.loja || sp.busca || sp.ofertas === '1' || sp.queda === '1' || !!sp.ordem

    const setParam = (key: ChaveFiltroLoja, value: string) => montarHref(sp, key, value)

    return (
        <>
            <PageBreadcrumb items={[{ name: 'Loja', path: '/loja' }]} />
        <main className="min-h-dvh bg-background pb-20">
            {/* Cabeçalho: título, busca e um único aviso de afiliado. */}
            <section className="page-wrap flex flex-col gap-3 pb-1 pt-6 sm:pt-7 lg:flex-row lg:items-center lg:gap-8 lg:border-b lg:border-border lg:pb-5">
                <h1 className="font-[family-name:var(--font-playfair)] shrink-0 whitespace-nowrap text-[34px] font-bold leading-none sm:text-[44px] lg:text-[40px]">
                    Loja<span className="text-accent">.</span>
                    <span className="ml-3.5 font-sans text-[13px] font-semibold text-muted lg:sr-only">{products.length} produtos</span>
                </h1>
                <form role="search" className="flex items-center gap-2 lg:max-w-xl lg:flex-1">
                    {sp.categoria && <input type="hidden" name="categoria" value={sp.categoria} />}
                    {sp.loja && <input type="hidden" name="loja" value={sp.loja} />}
                    {sp.ofertas === '1' && <input type="hidden" name="ofertas" value="1" />}
                    {sp.queda === '1' && <input type="hidden" name="queda" value="1" />}
                    {sp.ordem && <input type="hidden" name="ordem" value={sp.ordem} />}
                    <input name="busca" type="search" aria-label="Buscar na loja" defaultValue={sp.busca ?? ''} placeholder="Procure seu grupo, álbum ou skincare…"
                        className="h-11 min-w-0 flex-1 rounded-full border border-border-strong bg-surface px-4 text-[14px] text-foreground placeholder:text-muted focus:border-foreground focus:outline-hidden" />
                    <button type="submit" className="h-11 shrink-0 rounded-full bg-foreground px-5 text-[13px] font-bold text-background transition-opacity hover:opacity-85">
                        Buscar
                    </button>
                    {hasActive && (
                        <a href="/loja" className="flex h-11 shrink-0 items-center rounded-full border border-border px-4 text-[13px] font-semibold text-muted transition-colors hover:border-accent/50 hover:text-accent">
                            Limpar
                        </a>
                    )}
                </form>
                <p className="text-[11.5px] leading-snug text-foreground-subtle lg:ml-auto lg:max-w-72 lg:text-right">
                    Comprando por aqui você paga o mesmo e ajuda o {SITE_NAME} a continuar. (Links de afiliado.)
                </p>
            </section>

            <div className="page-wrap py-4 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-8 lg:py-6">
                {/* 1.12: o site é ampliado no computador (globals.css, body zoom) e o dvh não é dividido sozinho. */}
                {/* No celular `contents`: as faixas rolam de lado e a de categorias continua fixa no topo. */}
                <aside aria-label="Filtros" className="contents lg:sticky lg:top-[60px] lg:block lg:max-h-[calc(100dvh/1.12-68px)] lg:space-y-2 lg:overflow-y-auto lg:overscroll-contain lg:pr-1 lg:[scrollbar-width:thin]">
                    <div className="sticky top-0 z-20 -mx-4 border-y border-border bg-background px-4 py-2.5 lg:static lg:mx-0 lg:border-x-0 lg:border-b-0 lg:border-t-2 lg:border-foreground lg:px-0 lg:pb-0 lg:pt-2.5">
                        <p className={`${TITULO_DE_FILTRO} hidden lg:block`}>Categorias</p>
                        <div className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col lg:gap-0" role="group" aria-label="Categorias">
                            <a href={setParam('categoria', '')} className={filtro(!sp.categoria)}>Todos</a>
                            {totalOfertas > 0 && (
                                <a href={setParam('ofertas', sp.ofertas === '1' ? '' : '1')} className={filtro(sp.ofertas === '1')}>
                                    <span>🔥 Ofertas</span><span className={CONTAGEM}>{totalOfertas}</span>
                                </a>
                            )}
                            {totalQuedas > 0 && (
                                <a href={setParam('queda', sp.queda === '1' ? '' : '1')} className={filtro(sp.queda === '1')}>
                                    <span>📉 Baixou de preço</span><span className={CONTAGEM}>{totalQuedas}</span>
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

                    {!hasActive && gruposDaLoja.length >= 3 && (
                        <nav data-bloco="loja-por-grupo" aria-label="Produtos por grupo" className="group mt-3 lg:mt-0">
                            <p className={TITULO_DE_FILTRO}>Pelo seu grupo</p>
                            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:gap-0 lg:px-0">
                                {gruposDaLoja.map((g, i) => (
                                    <Link key={g.id} href={`/loja/grupo/${g.slug}`} className={`${filtro(false)} ${i >= GRUPOS_A_VISTA ? 'lg:hidden lg:group-has-[:checked]:flex' : ''}`}>
                                        <span>{stripHtml(g.title.rendered)}</span> <span className={CONTAGEM}>{porGrupo.get(g.id)}</span>
                                    </Link>
                                ))}
                            </div>
                            {gruposDaLoja.length > GRUPOS_A_VISTA && (
                                <label className="hidden cursor-pointer px-2.5 py-1 text-[12.5px] font-bold text-accent-a11y hover:underline has-[:focus-visible]:outline-2 lg:block">
                                    <input type="checkbox" className="sr-only" />
                                    <span className="group-has-[:checked]:hidden">+ {gruposDaLoja.length - GRUPOS_A_VISTA} grupos</span>
                                    <span className="hidden group-has-[:checked]:inline">Mostrar menos</span>
                                </label>
                            )}
                        </nav>
                    )}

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

                <div className="mt-5 min-w-0 space-y-10 lg:mt-0">
                    {products.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted">
                            <ShoppingBag className="h-12 w-12 opacity-20" />
                            <p className="text-sm">Em breve: produtos selecionados chegando.</p>
                        </div>
                    ) : (
                        <>
                            {/* Destaques — só quando não há filtro ativo */}
                            {!hasActive && featured.length > 0 && (
                                <section>
                                    <div className={CABECALHO_DE_SECAO}>
                                        <h2 className={TITULO_DE_SECAO}>Os queridinhos</h2>
                                    </div>
                                    <VitrineVista contexto="loja:destaques" produtoIds={featured.slice(0, 4).map(p => p.id)} className={GRADE}>
                                        {featured.slice(0, 4).map(p => <div key={p.id} className="[&>*]:h-full"><StoreCard product={p} vitrine contexto="loja:destaques" link={productLinks.get(p.id)} /></div>)}
                                    </VitrineVista>
                                </section>
                            )}

                            {/* Resultado filtrado sem agrupamento */}
                            {hasActive ? (
                                filtered.length === 0 ? (
                                    <p className="py-16 text-center text-sm text-muted">Não achamos nada com esse nome. Tente o nome do grupo.</p>
                                ) : (
                                    <section>
                                        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                                            <p className="text-[12px] text-muted">{filtered.length} produto{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}</p>
                                            <div className="flex items-center gap-2" role="group" aria-label="Ordenar por preço">
                                                {([['', 'Relevância'], ['menor', 'Menor preço'], ['maior', 'Maior preço']] as const).map(([valor, rotulo]) => (
                                                    <a key={rotulo} href={setParam('ordem', valor)} aria-current={(sp.ordem ?? '') === valor ? 'true' : undefined}
                                                        className={`flex h-9 items-center whitespace-nowrap rounded-full border px-3.5 text-[12px] font-bold transition-colors ${(sp.ordem ?? '') === valor ? 'border-accent text-accent-a11y' : 'border-border-strong text-foreground-subtle hover:border-accent/50 hover:text-accent'}`}>
                                                        {rotulo}
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                        <VitrineVista contexto="loja:filtro" produtoIds={filtered.slice(0, 8).map(p => p.id)} className={GRADE}>
                                            {filtered.map(p => <StoreCard key={p.id} product={p} vitrine contexto="loja:filtro" link={productLinks.get(p.id)} />)}
                                        </VitrineVista>
                                    </section>
                                )
                            ) : (
                                /* Agrupado por categoria */
                                ordenarCategorias(byCategory).map(cat => [cat, byCategory[cat]] as const).map(([cat, items]) => (
                                    <section key={cat} id={`categoria-${cat}`}>
                                        <div className={CABECALHO_DE_SECAO}>
                                            <h2 className={TITULO_DE_SECAO}>{formatCategory(cat)}</h2>
                                            {items.length > ITENS_POR_CATEGORIA ? (
                                                <a href={setParam('categoria', cat)} className="hidden text-[13.5px] font-bold text-accent-a11y hover:underline lg:block">
                                                    Ver todos os {items.length} →
                                                </a>
                                            ) : (
                                                <span className="text-[12px] font-semibold text-muted">{items.length} produto{items.length !== 1 ? 's' : ''}</span>
                                            )}
                                        </div>
                                        <VitrineVista contexto={`loja:categoria:${cat}`} produtoIds={items.slice(0, 8).map(p => p.id)} className={GRADE}>
                                            {items.slice(0, ITENS_POR_CATEGORIA).map((p, i) => <div key={p.id} className={`[&>*]:h-full ${i >= ITENS_POR_CATEGORIA_CELULAR ? 'max-sm:hidden' : ''}`}><StoreCard product={p} vitrine contexto={`loja:categoria:${cat}`} link={productLinks.get(p.id)} /></div>)}
                                        </VitrineVista>
                                        {items.length > ITENS_POR_CATEGORIA_CELULAR && (
                                            <a href={setParam('categoria', cat)}
                                                className={`mt-4 h-11 ${items.length > ITENS_POR_CATEGORIA ? 'flex lg:hidden' : 'flex sm:hidden'} items-center justify-center rounded-full border border-border-strong text-[13px] font-bold text-foreground transition-colors hover:border-accent hover:text-accent`}>
                                                Ver todos os {items.length} de {formatCategory(cat)} →
                                            </a>
                                        )}
                                    </section>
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
