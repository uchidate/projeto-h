import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { getWPImage, stripHtml } from '@/lib/utils'
import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import { HubBusca, type ItemBusca } from '@/components/cultura/HubBusca'
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd'
import { JsonLd } from '@/components/seo/JsonLd'
import { ADSENSE } from '@/lib/config/ads'
import { SITE_URL, baseOG, baseTwitter } from '@/lib/constants/site'
import { getCategories, getPostBySlug, getPosts } from '@/lib/wordpress/posts'
import { getSiteSettings } from '@/lib/wordpress/site-settings'
import type { WPPost } from '@/lib/wordpress/types'
import { metaDescription } from '@/lib/seo/metaDescription'
import { htmlLang } from '@/lib/i18n/format'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'
import { buildAlternatesAtivos } from '@/lib/i18n/alternates'
import { href } from '@/lib/i18n/routes'
import trilhasData from '@/lib/cultura/trilhas.json'
import { postsTraduzidosPorSlugPt } from '@/lib/cultura/guias-traduzidos'
import { slugPublicoDoPost } from '@/lib/blog/translations'
import { proximasFestas } from '@/lib/cultura/festas'
import { DivisorNumerado } from '@/components/ui/DivisorNumerado'
import { COR_CULTURA, COR_FESTA, VerTodos, type Guia } from './pagina101/comum'
import { FestasProximas } from './pagina101/FestasProximas'
import { GuiasDeInicio } from './pagina101/GuiasDeInicio'
import { OutrosTemas } from './pagina101/OutrosTemas'
import { ReportagensDaCultura } from './pagina101/ReportagensDaCultura'
import { TrilhasDeGuias } from './pagina101/TrilhasDeGuias'

/** Metadados da página no idioma; o canonical e o hreflang usam a URL de cada idioma. */
export async function buildCulturaMetadata(locale: Locale = DEFAULT_LOCALE): Promise<Metadata> {
    const t = await getTranslations({ locale, namespace: 'entity.cultura101' })
    const url = `${SITE_URL}${href('cultura101', undefined, locale)}`
    return {
        title: t('title'),
        description: t('description'),
        alternates: buildAlternatesAtivos('cultura101', undefined, locale),
        openGraph: { ...baseOG(url), title: t('title'), description: t('description') },
        twitter: { ...baseTwitter(), title: t('title'), description: t('description') },
    }
}

const INICIO: string[] = trilhasData.inicio

/** Trilhas de leitura: a lista vem do WordPress sem agrupamento, então o agrupamento é de `lib/cultura/trilhas.json` (dado, não código). Guia fora do mapa cai em "Mais guias". */
const TRILHAS = trilhasData.trilhas as { id: 'language' | 'traditions' | 'kpop' | 'drama'; cor: string; slugs: string[] }[]

function agruparGuias(guias: Guia[]) {
    const slug = (g: Guia) => g.href.replace('/blog/', '')
    const usados = new Set<string>(INICIO)
    const inicio = INICIO.map(s => guias.find(g => slug(g) === s)).filter((g): g is Guia => !!g)
    const trilhas = TRILHAS.map(t => {
        t.slugs.forEach(s => usados.add(s))
        return { id: t.id as string, cor: t.cor, guias: t.slugs.map(s => guias.find(g => slug(g) === s)).filter((g): g is Guia => !!g) }
    })
    const resto = guias.filter(g => !usados.has(slug(g)))
    if (resto.length > 0) trilhas.push({ id: 'more', cor: '#6d3fc0', guias: resto })
    return { inicio, trilhas: trilhas.filter(t => t.guias.length > 0) }
}

const lista = { items: [], total: 0, totalPages: 0 }
const ou = <T,>(valor: T) => (r: PromiseSettledResult<T>) => (r.status === 'fulfilled' ? r.value : valor)

export default async function CulturaCoreanaPage({ locale = DEFAULT_LOCALE }: { locale?: Locale }) {
    const t = await getTranslations({ locale, namespace: 'entity.cultura101' })
    const emPt = locale === DEFAULT_LOCALE
    const [settings, culturaPosts, categorias, ...resto] = await Promise.allSettled([
        getSiteSettings(),
        // Margem larga: guias e posts de outros temas ocupam o topo da categoria, e as reportagens vêm depois deles.
        getPosts({ category: 'cultura', perPage: 40, includeContent: false, lang: emPt ? undefined : locale }),
        getCategories(),
        // Em outro idioma as capas e resumos vêm dos posts traduzidos, não dos originais.
        ...INICIO.map(slug => (emPt ? getPostBySlug(slug) : Promise.resolve(null))),
        postsTraduzidosPorSlugPt(locale, [...INICIO, ...TRILHAS.flatMap(t => t.slugs)]),
    ])
    const capasInicio = resto.slice(0, INICIO.length)
    const traduzidos = ou<Map<string, WPPost>>(new Map())(resto[INICIO.length] as PromiseSettledResult<Map<string, WPPost>>)
    const slugDoGuia = (g: Guia) => g.href.replace('/blog/', '')
    const guiasPt = ou<Awaited<ReturnType<typeof getSiteSettings>> | null>(null)(settings)?.cultureGuides ?? []
    // Em outro idioma só entra guia com tradução publicada, com o título da versão traduzida; o link segue o slug do original.
    const guias: Guia[] = emPt ? guiasPt : guiasPt.flatMap(g => {
        const post = traduzidos.get(slugDoGuia(g))
        return post ? [{ ...g, label: stripHtml(post.title.rendered) }] : []
    })
    const { inicio, trilhas } = agruparGuias(guias)
    const slugsGuias = new Set(guias.map(slugDoGuia))
    // "Cultura" no WordPress é a categoria mais ampla: o que tem categoria própria (comida, K-beauty, merch) fica no tema dele.
    const idsDeOutroTema = new Set(ou<Awaited<ReturnType<typeof getCategories>>>([])(categorias).filter(c => c.slug === 'comida' || c.slug === 'k-beauty' || c.slug === 'merch').map(c => c.id))
    const reportagens = ou<Awaited<ReturnType<typeof getPosts>>>(lista)(culturaPosts).items
        .filter(p => !slugsGuias.has(slugPublicoDoPost(p.translations, p.slug)) && !p.categories?.some(id => idsDeOutroTema.has(id)) && getWPImage(p._embedded, p.featured_image_url))
        .slice(0, 4)
    const capas = new Map<string, string>()
    const resumos = new Map<string, string>()
    capasInicio.forEach((r, i) => {
        const post = emPt
            ? ou<Awaited<ReturnType<typeof getPostBySlug>>>(null)(r as PromiseSettledResult<Awaited<ReturnType<typeof getPostBySlug>>>)
            : traduzidos.get(INICIO[i]) ?? null
        const imagem = post && getWPImage(post._embedded, post.featured_image_url)
        if (imagem) capas.set(INICIO[i], imagem.src)
        const resumo = post && (post.acf?.subtitle?.trim() || stripHtml(post.excerpt.rendered))
        if (resumo) resumos.set(INICIO[i], metaDescription(resumo, 120))
    })
    const itensBusca: ItemBusca[] = [
        ...guias.map(g => ({ rotulo: g.label, href: g.href, tipo: t('searchTag') })),
    ]
    const festas = proximasFestas()

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: t('title'),
        description: t('description'),
        url: `${SITE_URL}${href('cultura101', undefined, locale)}`,
        inLanguage: htmlLang(locale),
    }

    const atalhos = [
        guias.length > 0 && { id: 'guias', rotulo: t('shortcutGuides'), n: guias.length, cor: COR_CULTURA },
        festas.length > 0 && { id: 'festas', rotulo: t('shortcutFestivals'), n: festas.length, cor: COR_FESTA },
    ].filter(Boolean) as { id: string; rotulo: string; n: number; cor: string }[]

    let n = 0

    return (
        <>
            <JsonLd data={jsonLd} />
            <BreadcrumbJsonLd items={[{ name: t('breadcrumb'), path: href('cultura101', undefined, locale) }]} />

            {/* Topo no padrão de /artists: título, busca e atalhos numa faixa só. */}
            <section className="page-wrap pb-2 pt-6 sm:pt-7" data-bloco="lista-topo">
                <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:gap-7">
                    <h1 className="whitespace-nowrap font-[family-name:var(--font-playfair)] text-[34px] font-bold leading-none sm:text-[44px]">
                        {t('h1')}<span className="text-accent">.</span>
                    </h1>
                    <HubBusca itens={itensBusca} placeholder={t('searchPlaceholder')} />
                    {atalhos.length > 0 && (
                        <nav aria-label={t('sectionsAria')} className="-mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:ml-auto lg:overflow-visible lg:px-0">
                            {atalhos.map(a => (
                                <a key={a.id} href={`#${a.id}`} className="touch-target flex h-10 shrink-0 items-center border border-border-strong px-4 text-[14px] font-semibold text-foreground transition-colors hover:border-accent/60">{a.rotulo}</a>
                            ))}
                        </nav>
                    )}
                </div>
                <p className="mt-3 text-[13px] text-muted">{t('count', { count: guias.length })}</p>
            </section>

            <div className="page-wrap space-y-10 py-8">
                {guias.length > 0 && (
                    <section aria-label={t('guidesAria')} className="space-y-5">
                        <DivisorNumerado n={++n} id="guias" titulo={t('chapterTitle')} sub={t('chapterSub', { count: guias.length })} cor={COR_CULTURA} />
                        {inicio.length > 0 && <GuiasDeInicio t={t} inicio={inicio} capas={capas} resumos={resumos} />}
                        <TrilhasDeGuias t={t} trilhas={trilhas} />
                        {reportagens.length > 0 && <ReportagensDaCultura t={t} reportagens={reportagens} locale={locale} />}
                        <div className="flex flex-wrap gap-x-6 gap-y-2">
                            <VerTodos href="/guias" cor={COR_CULTURA}>{t('seeAllGuides')}</VerTodos>
                            <VerTodos href="/blog?category=cultura" cor={COR_CULTURA}>{t('moreReports')}</VerTodos>
                        </div>
                    </section>
                )}

                {ADSENSE.slots.inline && guias.length > 0 && (
                    <div className="empty:hidden">
                        <AdSlotInline slot={ADSENSE.slots.inline} layout="feed" analyticsPlacement="cultura_101" />
                    </div>
                )}

                {festas.length > 0 && (
                    <section aria-label={t('festivalsAria')} className="space-y-5">
                        <DivisorNumerado n={++n} id="festas" titulo={t('festivalsTitle')} sub={t('festivalsSub')} cor={COR_FESTA} />
                        <FestasProximas t={t} festas={festas} locale={locale} />
                    </section>
                )}

                <section aria-label={t('othersAria')} className="grid gap-4 md:grid-cols-2">
                    <OutrosTemas t={t} emPt={emPt} />
                </section>
            </div>
        </>
    )
}
