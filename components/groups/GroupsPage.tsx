import { formatNumber } from '@/lib/i18n/format'
import { BuscaRecolhivel } from '@/components/ui/BuscaRecolhivel'
import { DestaqueListagem } from '@/components/ui/DestaqueListagem'
import { chipListagem } from '@/lib/ui/listagem'
import { getTranslations } from 'next-intl/server'
import { DEFAULT_LOCALE, LOCALE_META, type Locale } from '@/lib/i18n/config'
import Image from 'next/image'
import { BarraAncorada } from '@/components/ui/BarraAncorada'
import { ContinueDeOndeParou } from '@/components/artists/lista/ContinueDeOndeParou'
import Link from '@/components/i18n/LocalizedLink'
import { Fragment } from 'react'
import { Users } from 'lucide-react'
import type { WPGroup } from '@/lib/wordpress/types'
import { ShopRelatedSection } from '@/components/ui/ShopRelatedSection'
import { QuizWidget } from '@/components/ui/QuizWidget'
import type { StoreProduct } from '@/lib/wordpress/store'
import { getWPImage, stripHtml } from '@/lib/utils'
import { SearchInput } from '@/components/ui/SearchInput'
import { Pagination } from '@/components/ui/Pagination'
import { AdSlotInline } from '@/components/ui/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import { JsonLd } from '@/components/seo/JsonLd'
import { SITE_URL, SITE_NAME } from '@/lib/constants/site'
import { EmptyState } from '@/components/ui/EmptyState'
import { GENERATIONS } from '@/lib/constants/generations'
import { temRecurso } from '@/lib/i18n/recursos'
import { EM_ALTA_QTD } from '@/lib/constants/em-alta'
import { SERIF, H2, KICKER } from './lista/comum'
import { metaTipoAno, GroupTile } from './lista/GroupTile'
export { GroupCard } from './lista/GroupCard'
export { fandomValido } from './lista/GroupTile'

const TYPE_FILTERS = ['girl_group', 'boy_group', 'co_ed'] as const

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

interface GeracaoResumo { slug: string; label: string; fotos: WPGroup[] }

interface DebutDoMes { slug: string; nome: string; dia: number; ano: number }

interface Props {
    groups: WPGroup[]
    total: number
    totalPages: number
    currentPage: number
    search?: string
    type?: string
    active?: string
    letter?: string
    generation?: string
    order?: string
    letterCounts: Record<string, number>
    emAlta?: WPGroup[]
    geracoes?: GeracaoResumo[]
    debutaram?: DebutDoMes[]
    mesNome?: string
    /** Rostos das integrantes por id do grupo, para o hover dos cards. */
    integrantes?: Record<number, { nome: string; foto: string }[]>
    shopProducts?: StoreProduct[]
    locale?: Locale
}

const aba = (ativo: boolean) =>
    `flex h-11 shrink-0 items-center border-b-2 text-[14px] font-semibold transition-colors ${ativo ? 'border-accent text-accent' : 'border-transparent text-foreground-subtle hover:text-foreground'}`

export async function GroupsPage({ locale = DEFAULT_LOCALE, groups, total, totalPages, currentPage, search, type, active, letter, generation, order, letterCounts, emAlta = [], geracoes = [], debutaram = [], mesNome, integrantes = {}, shopProducts = [] }: Props) {
    const t = await getTranslations({ locale, namespace: 'client.groupsLista' })
    const emPt = locale === DEFAULT_LOCALE
    const tipos: Record<string, string> = { girl_group: t('types.girl_group'), boy_group: t('types.boy_group'), co_ed: t('types.co_ed'), solo: t('types.solo') }
    const nomeGeracao = (g: { slug: string; label: string }) => (emPt ? g.label : t('genLong', { n: g.slug }))
    const siglaGeracao = (g: { slug: string; shortLabel: string }) => (emPt ? g.shortLabel : t('genShort', { n: g.slug }))
    const hasLetterCounts = Object.keys(letterCounts).length > 0
    const inicio = currentPage === 1 && !search && !type && !active && !letter && !generation && !order
    const numero = (n: number) => formatNumber(n, undefined, locale)

    function buildHref(overrides: Record<string, string | undefined> = {}) {
        const params = new URLSearchParams()
        const next = { search, type, active, letter, generation, order, ...overrides }
        if (next.search) params.set('search', next.search)
        if (next.type) params.set('type', next.type)
        if (next.active) params.set('active', next.active)
        if (next.letter) params.set('letter', next.letter)
        if (next.generation) params.set('generation', next.generation)
        if (next.order) params.set('order', next.order)
        const page = overrides.page
        if (page && page !== '1') params.set('page', page)
        const qs = params.toString()
        return `/groups${qs ? `?${qs}` : ''}`
    }
    const proximaPagina = currentPage < totalPages ? buildHref({ page: String(currentPage + 1) }) : null
    const restantes = Math.max(0, total - currentPage * 48)
    // Na página inicial quem já está em "Em alta" não se repete na grade.
    const idsEmAlta = new Set(inicio ? emAlta.map(g => g.id) : [])
    const grade = groups.filter(g => !idsEmAlta.has(g.id))

    const leaderboard = ADSENSE.slots.leaderboard
    const inline = ADSENSE.slots.inline

    return (
        <>
            <JsonLd data={{
                '@context': 'https://schema.org',
                '@type': 'CollectionPage',
                name: `${t('schemaName')} | ${SITE_NAME}`,
                description: t('schemaDescription'),
                url: `${SITE_URL}/${locale}/groups`,
                inLanguage: LOCALE_META[locale].htmlLang,
                publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
            }} />

            {/* ── Topo: título, busca e tipo numa faixa só; geração logo abaixo ── */}
            <section className="page-wrap pb-2 pt-3 sm:pt-7" data-bloco="lista-topo">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:flex-nowrap lg:gap-7">
                    <h1 className={`${SERIF} whitespace-nowrap max-sm:sr-only text-[26px] font-bold leading-none sm:text-[44px]`}>
                        {t('groups')}<span className="sr-only">{t('groupsSr')}</span><span className="text-accent">.</span>
                        <span className="ml-3.5 font-sans text-[13px] font-semibold text-muted max-sm:hidden sm:text-[14px]">{numero(total)}</span>
                    </h1>
                    <BuscaRecolhivel rotulo={t('searchPlaceholder')} aberta={Boolean(search)} className="min-w-[150px] flex-1 lg:contents">
                        <SearchInput placeholder={t('searchPlaceholder')} current={search} className="!h-11 sm:!h-12 border-border-strong bg-surface lg:!w-full lg:max-w-[560px] lg:flex-1" />
                    </BuscaRecolhivel>
                    <div className="flex gap-2 overflow-x-auto max-sm:order-2 max-sm:-mr-4 max-sm:min-w-0 max-sm:flex-1 max-sm:pr-4 sm:max-lg:-mx-4 sm:max-lg:basis-[calc(100%+2rem)] sm:max-lg:px-4 max-sm:[&>*]:text-[13px] lg:ml-auto lg:overflow-visible" role="group" aria-label={t('typeAria')}>
                        <Link href={buildHref({ type: undefined, letter: undefined, page: '1' })} className={chipListagem(!type)}>{t('all')}</Link>
                        {TYPE_FILTERS.map(f => (
                            <Link key={f} href={buildHref({ type: f, letter: undefined, page: '1' })} className={chipListagem(type === f)}>{tipos[f]}</Link>
                        ))}
                    </div>
                </div>
                <div className="-mx-4 mt-2 flex items-center gap-2 overflow-x-auto px-4 sm:mt-3.5 lg:mx-0 lg:overflow-visible lg:px-0" role="group" aria-label={t('genStatusAria')}>
                    <span className={`${KICKER} mr-1.5 shrink-0 text-muted`}>{t('generation')}</span>
                    {GENERATIONS.map(g => (
                        <Link key={g.slug} href={buildHref({ generation: generation === g.slug ? undefined : g.slug, page: '1' })}
                            className={`flex h-8 shrink-0 items-center rounded-full border px-3 text-[12px] font-bold ${generation === g.slug ? 'border-foreground bg-foreground text-background' : 'border-border-strong text-foreground hover:border-accent/60'}`}>{siglaGeracao(g)}</Link>
                    ))}
                    <Link href={buildHref({ active: active === 'true' ? undefined : 'true', page: '1' })}
                        className={`ml-auto flex h-8 shrink-0 items-center rounded-full border px-3 text-[12px] font-bold ${active === 'true' ? 'border-foreground bg-foreground text-background' : 'border-border-strong text-foreground hover:border-accent/60'}`}>{t('onlyActive')}</Link>
                </div>
            </section>

            {inicio && <ContinueDeOndeParou preferido="grupo" />}

            {inicio && emAlta[0] && (
                <DestaqueListagem href={`/groups/${emAlta[0].slug}`} imagem={getWPImage(emAlta[0]._embedded, emAlta[0].featured_image_url) ?? undefined}
                    titulo={stripHtml(emAlta[0].title.rendered)} meta={metaTipoAno(emAlta[0].acf ?? {}, tipos)} />
            )}

            {/* ── Em alta ── */}
            {inicio && emAlta.length > 0 && (
                <section className="page-wrap pt-4 sm:pt-8" data-bloco="lista-em-alta">
                    <h2 className={H2}>{t('trending')}</h2>
                    <ul className="-mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 lg:grid-cols-10 lg:gap-4">
                        {emAlta.slice(0, EM_ALTA_QTD).map((g, i) => {
                            const foto = getWPImage(g._embedded, g.featured_image_url)
                            const nome = stripHtml(g.title.rendered)
                            const acf = g.acf ?? {}
                            const meta = metaTipoAno(acf, tipos)
                            return (
                                <li key={g.id} className={`w-[110px] shrink-0 sm:w-auto ${i === 0 ? 'max-sm:hidden' : ''}`}>
                                    <Link href={`/groups/${g.slug}`} data-posicao={i + 1} className="group block">
                                        <span className="relative block aspect-3/4 overflow-hidden bg-surface">
                                            {foto && <Image src={foto.src} alt={foto.alt || nome} fill priority={i < 3} sizes="(max-width: 640px) 110px, (max-width: 1024px) 25vw, 12vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />}
                                            <span aria-hidden className="absolute inset-x-0 top-0 h-1/4 bg-linear-to-b from-black/45 to-transparent" />
                                            <span aria-hidden className={`absolute left-2 top-1 ${SERIF} text-[34px] font-bold leading-none text-transparent sm:left-2.5 sm:text-[40px]`} style={{ WebkitTextStroke: '1.2px rgba(255,255,255,.95)', filter: 'drop-shadow(0 1px 4px rgba(0,0,0,.7))' }}>{String(i + 1).padStart(2, '0')}</span>
                                        </span>
                                        <span className="mt-2.5 flex items-baseline justify-between gap-2">
                                            <span className="truncate text-[13px] font-extrabold sm:text-[14px]">{nome}</span>
                                        </span>
                                        {meta && <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.08em] text-accent">{meta}</span>}
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </section>
            )}
            {inicio && leaderboard && <div className="page-wrap pt-7"><AdSlotInline slot={leaderboard} layout="topo" analyticsPlacement="groups_leaderboard" /></div>}

            {/* ── Explore por geração ── */}
            {inicio && geracoes.length > 0 && (
                <section className="page-wrap pt-10" data-bloco="lista-geracoes">
                    <h2 className={H2}>{t('exploreByGeneration')}</h2>
                    {/* No celular, uma faixa deslizável: em duas linhas o bloco tomava meia tela antes da lista. */}
                    <ul className="-mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 lg:gap-4">
                        {geracoes.map(ger => (
                            <li key={ger.slug} className="w-[44%] shrink-0 sm:w-auto">
                                <Link href={buildHref({ generation: ger.slug, page: '1' })} className="block border border-border-strong bg-surface p-3 transition-colors hover:border-accent/60 sm:p-[18px]">
                                    <span className={`${SERIF} block text-[19px] font-semibold sm:text-[24px]`}>{nomeGeracao(ger)}</span>
                                    <span className="mt-3 grid grid-cols-2 gap-1 sm:grid-cols-4 sm:gap-1.5">
                                        {ger.fotos.slice(0, 4).map((g, i) => {
                                            const foto = getWPImage(g._embedded, g.featured_image_url)
                                            return (
                                                <span key={g.id} className={`relative aspect-square overflow-hidden bg-background ${i > 1 ? 'hidden sm:block' : ''}`}>
                                                    {foto && <Image src={foto.src} alt="" fill sizes="80px" className="object-cover object-top" />}
                                                </span>
                                            )
                                        })}
                                    </span>
                                    <span className="mt-3 block text-[12px] font-semibold text-accent sm:text-[13px]">{t('seeGeneration')}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* ── Debutaram no mês ── */}
            {inicio && debutaram.length > 0 && mesNome && (
                <section className="page-wrap pt-10" data-bloco="lista-debut-mes">
                    <h2 className={H2}>{t('debutedIn', { month: mesNome })}</h2>
                    <ul className="-mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
                        {debutaram.slice(0, 5).map((d, i) => (
                            <li key={d.slug} className="w-[170px] shrink-0 sm:w-auto">
                                <Link href={`/groups/${d.slug}`} data-posicao={i + 1} className="block border border-border-strong bg-surface p-4 transition-colors hover:border-accent/60">
                                    <span className={`${KICKER} block text-accent`}>{t('debutDay', { day: String(d.dia).padStart(2, '0'), month: emPt ? mesNome.slice(0, 3) : mesNome.slice(0, 3) })}</span>
                                    <span className="mt-1.5 block truncate text-[18px] font-extrabold">{d.nome}</span>
                                    <span className="mt-1 block text-[13px] text-muted">{t('debutedYear', { year: d.ano })}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* ── Todos os grupos ── */}
            <section className="page-wrap pt-10" data-bloco="lista-todos">
                <div className="flex flex-col gap-1 border-b border-border sm:flex-row sm:items-end sm:justify-between">
                    <h2 className={`${H2} sm:order-2 sm:pb-3`}>{t('allGroups')}</h2>
                    <div className="-mx-4 flex gap-6 overflow-x-auto px-4 sm:order-1 sm:mx-0 sm:px-0" role="group" aria-label={t('sortAria')}>
                        <Link href={buildHref({ order: undefined, letter: undefined, page: '1' })} className={aba(!order)}>{t('popular')}</Link>
                        <Link href={buildHref({ order: 'az', page: '1' })} className={aba(order === 'az')}>A–Z</Link>
                        <Link href={buildHref({ order: 'novos', letter: undefined, page: '1' })} className={aba(order === 'novos')}>{t('newest')}</Link>
                    </div>
                </div>

                {order === 'az' && (
                    <BarraAncorada deslocamento={44} z={10} className="border-b border-border bg-background">
                        <div className="relative">
                            <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-10 bg-linear-to-r from-transparent to-background" />
                            <div className="flex gap-0.5 overflow-x-auto py-2 pr-10" style={{ scrollbarWidth: 'none' }}>
                                {ALPHA.map(L => {
                                    const count = letterCounts[L] ?? 0
                                    const isActive = letter === L
                                    const disabled = hasLetterCounts && count === 0
                                    return (
                                        <Link key={L} href={disabled ? '#' : buildHref({ letter: isActive ? undefined : L, page: '1' })} aria-disabled={disabled}
                                            className={`flex h-9 w-[30px] shrink-0 items-center justify-center font-mono text-[13px] font-bold transition-colors sm:w-[34px] ${isActive ? 'bg-accent-a11y text-white' : disabled ? 'cursor-default text-muted/30' : 'text-foreground hover:bg-surface'}`}>{L}</Link>
                                    )
                                })}
                            </div>
                        </div>
                    </BarraAncorada>
                )}

                <div className="py-6 sm:py-7">
                    {groups.length === 0 ? (
                        <EmptyState
                            icon={<Users size={48} />}
                            title={t('emptyTitle')}
                            description={search ? t('emptySearch', { query: search }) : letter ? t('emptyLetter', { letter }) : t('emptyNone')}
                            actionHref="/groups"
                            actionLabel={t('emptyAction')}
                        />
                    ) : (
                        // Fatias de 12 (divide 2, 3, 4 e 6 colunas) com o anúncio entre elas, fora da grade, para não deixar órfãos.
                        (() => {
                            const CORTE = 12
                            const temAnuncio = !!inline && grade.length >= CORTE * 2
                            const blocos = temAnuncio ? [grade.slice(0, CORTE), grade.slice(CORTE)] : [grade]
                            let offset = 0
                            return blocos.map((bloco, b) => {
                                const inicioBloco = offset
                                offset += bloco.length
                                return (
                                    <Fragment key={b}>
                                        {b > 0 && <div className="my-6"><AdSlotInline slot={inline!} layout="feed" analyticsPlacement="groups_grid" /></div>}
                                        <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-6 lg:gap-x-4">
                                            {bloco.map((g, i) => <GroupTile key={g.id} group={g} integrantes={integrantes[g.id]} priority={!inicio && inicioBloco + i < 6} tipos={tipos} textos={{ fandom: t('fandom'), ended: t('ended') }} />)}
                                        </div>
                                    </Fragment>
                                )
                            })
                        })()
                    )}

                    {proximaPagina && (
                        <div className="mt-8 flex justify-center">
                            <Link href={proximaPagina} className="touch-target inline-flex h-12 items-center border border-accent px-7 text-[15px] font-bold text-accent hover:bg-accent/10">
                                {t('seeMore', { count: restantes })}
                            </Link>
                        </div>
                    )}
                    <Pagination currentPage={currentPage} totalPages={totalPages} buildHref={(page) => buildHref({ page: String(page) })} />
                </div>
            </section>

            {inicio && temRecurso('loja', locale) && shopProducts.length > 0 && (
                <ShopRelatedSection title={t('merch')} products={shopProducts} verTudoLabel={t('seeStore')} contexto="listagem:grupos" />
            )}

            {inicio && temRecurso('quiz', locale) && <QuizWidget category="k-pop" title={t('quizTitle')} description={t('quizText')} />}
        </>
    )
}
