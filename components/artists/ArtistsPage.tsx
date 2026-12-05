'use client'

import { BuscaRecolhivel } from '@/components/ui/BuscaRecolhivel'
import { chipListagem } from '@/lib/ui/listagem'
import { formatNumber } from '@/lib/i18n/format'
import { LOCALE_META, DEFAULT_LOCALE } from '@/lib/i18n/config'
import Link from '@/components/i18n/LocalizedLink'
import { usePathname } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { Mic2, Search, SlidersHorizontal, X } from 'lucide-react'
import { useCallback, useRef, useState, useEffect } from 'react'
import type { WPArtist } from '@/lib/wordpress/types'
import { Pagination } from '@/components/ui/Pagination'
import { Fragment } from 'react'
import { AdSlotInline } from '@/components/ui/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import { JsonLd } from '@/components/seo/JsonLd'
import { SITE_URL, SITE_NAME } from '@/lib/constants/site'
import { ArtistCard } from '@/components/artists/ArtistCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { RastreioDeFiltros } from '@/components/analytics/RastreioDeFiltros'
import { ContinueDeOndeParou } from '@/components/artists/lista/ContinueDeOndeParou'
import { EmAlta } from '@/components/artists/lista/EmAlta'
import { grupoDe } from '@/components/artists/lista/GanchoArtista'
import { AniversariosSemana } from '@/components/artists/lista/AniversariosSemana'
import { SalvarContextoLista } from '@/components/artists/lista/SalvarContextoLista'
import { labelsFor } from '@/lib/i18n/labels'
import { getWPImage, stripHtml } from '@/lib/utils'
import type { AniversarianteSemana } from '@/lib/artists/aniversarios'
import { LojaEmLinha } from '@/components/ui/LojaEmLinha'
import { QuizWidget } from '@/components/ui/QuizWidget'
import type { StoreProduct } from '@/lib/wordpress/store'
import { queryAtual } from '@/lib/listagem/query-atual'
import { consumirFocoBusca, navegarListagem } from '@/lib/listagem/navegar'

const SORT_VALUES = ['trending', 'popular', 'name', 'newest'] as const
const ROLE_VALUES = ['singer', 'actor', 'rapper', 'dancer', 'model'] as const

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

interface Props {
    artists: WPArtist[]
    total: number
    totalPages: number
    currentPage: number
    search?: string
    role?: string
    affiliation?: 'group' | 'solo'
    letter?: string
    sortBy?: string
    letterCounts: Record<string, number>
    perPage?: number
    aniversarios?: AniversarianteSemana[]
    shopProducts?: StoreProduct[]
    /** Nome dos grupos dos artistas da página, por id (alimenta a linha "Do grupo X" do cartão). */
    grupos?: Record<number, string>
    /** Grupos mais procurados (atalhos "Por grupo" do topo). */
    gruposEmAlta?: { slug: string; nome: string }[]
    /** Grupo escolhido em "Por grupo" (?group=slug): a lista mostra só os integrantes. */
    grupoAtivo?: { slug: string; nome: string }
    /** Faixa "Em alta agora": os mais noticiados em 14 dias (maisNoticiadas), calculados no servidor. */
    emAlta?: WPArtist[]
}

export function ArtistsPage({ artists, total, totalPages, currentPage, search, role, affiliation, letter, sortBy = 'trending', letterCounts, perPage = 48, aniversarios = [], shopProducts = [], grupos = {}, gruposEmAlta = [], grupoAtivo, emAlta = [] }: Props) {
    const pathname = usePathname()

    const [searchVal, setSearchVal] = useState(search ?? '')
    const [sortVal, setSortVal] = useState(sortBy)
    const [roleVal, setRoleVal] = useState(role ?? '')
    const [affiliationVal, setAffiliationVal] = useState(affiliation ?? '')
    // No celular a grade abre com as duas primeiras fatias (24 cartões); "Ver mais" mostra o resto da página.
    const [gradeInteira, setGradeInteira] = useState(false)

    const buildUrl = useCallback((s: string, sort: string, r: string, a: string) => {
        const params = queryAtual()
        if (s) params.set('search', s); else params.delete('search')
        if (sort && sort !== 'trending') params.set('sortBy', sort); else params.delete('sortBy')
        if (r) params.set('role', r); else params.delete('role')
        if (a) params.set('affiliation', a); else params.delete('affiliation')
        // Busca, atuação, ordem e vínculo valem para o acervo todo: escolher um deles sai do recorte por grupo.
        params.delete('group')
        params.delete('page')
        return params.toString() ? `${pathname}?${params}` : pathname
    }, [pathname])

    const buildHref = useCallback((overrides: Record<string, string | undefined> = {}) => {
        const params = queryAtual()
        const entries: Record<string, string | undefined> = { search, role, affiliation, letter, sortBy, ...overrides }
        if (entries.search) params.set('search', entries.search); else params.delete('search')
        if (entries.role) params.set('role', entries.role); else params.delete('role')
        if (entries.affiliation) params.set('affiliation', entries.affiliation); else params.delete('affiliation')
        if (entries.letter) params.set('letter', entries.letter); else params.delete('letter')
        if (entries.sortBy && entries.sortBy !== 'trending') params.set('sortBy', entries.sortBy); else params.delete('sortBy')
        if (overrides.page && overrides.page !== '1') params.set('page', overrides.page); else params.delete('page')
        return params.toString() ? `${pathname}?${params}` : pathname
    }, [search, role, affiliation, letter, sortBy, pathname])

    const searchRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const campoBusca = useRef<HTMLInputElement>(null)
    // A busca recarrega a página (lib/listagem/navegar.ts): devolve o foco ao campo.
    useEffect(() => {
        if (!consumirFocoBusca() || !campoBusca.current) return
        campoBusca.current.focus()
        campoBusca.current.setSelectionRange(campoBusca.current.value.length, campoBusca.current.value.length)
    }, [])

    useEffect(() => {
        if (searchVal === (search ?? '')) return
        if (searchRef.current) clearTimeout(searchRef.current)
        searchRef.current = setTimeout(() => navegarListagem(buildUrl(searchVal, sortVal, roleVal, affiliationVal), { manterFocoBusca: true }), 400)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- debounce da busca: só o texto digitado dispara. Incluir os outros filtros faria cada troca de filtro esperar 400ms de novo
    }, [searchVal])

    useEffect(() => {
        if (sortVal === sortBy) return
        navegarListagem(buildUrl(searchVal, sortVal, roleVal, affiliationVal))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- navega só quando a ordenação muda; os demais filtros entram na URL como valor atual, não como gatilho
    }, [sortVal])

    useEffect(() => {
        if (roleVal === (role ?? '')) return
        navegarListagem(buildUrl(searchVal, sortVal, roleVal, affiliationVal))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- navega só quando o papel muda; os demais filtros entram na URL como valor atual, não como gatilho
    }, [roleVal])

    useEffect(() => {
        if (affiliationVal === (affiliation ?? '')) return
        navegarListagem(buildUrl(searchVal, sortVal, roleVal, affiliationVal))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- navega só quando a afiliação muda; os demais filtros entram na URL como valor atual, não como gatilho
    }, [affiliationVal])

    const clear = () => { setSearchVal(''); setSortVal('trending'); setRoleVal(''); setAffiliationVal('') }
    const hasActive = !!(searchVal || sortVal !== 'trending' || roleVal || affiliationVal)
    const hasLetterCounts = Object.keys(letterCounts).length > 0

    const locale = useLocale() as keyof typeof LOCALE_META
    const labels = labelsFor(locale)
    const t = useTranslations('client.artistsLista')
    const emPt = locale === DEFAULT_LOCALE
    const SORT_OPTIONS = SORT_VALUES.map(value => ({ value, label: t(`sort.${value}`) }))
    const ROLE_OPTIONS = ROLE_VALUES.map(value => ({ value, label: t(`roles.${value}`) }))
    const SERIF = 'font-[family-name:var(--font-playfair)]'
    const numero = (n: number) => formatNumber(n, undefined, locale)

    // Página inicial sem filtro: é onde entram as faixas de descoberta. Com busca, filtro ou letra, o leitor já sabe o que quer.
    const semRecorte = !searchVal && !roleVal && !affiliationVal && !letter && !grupoAtivo
    const inicio = currentPage === 1 && semRecorte
    const emAltaArtistas = inicio && sortBy === 'trending' ? emAlta : []
    // Quem está na faixa não se repete na grade logo abaixo.
    const naFaixa = new Set(emAltaArtistas.map(a => a.id))
    const grade = naFaixa.size > 0 ? artists.filter(a => !naFaixa.has(a.id)) : artists

    const rotulo = [SORT_OPTIONS.find(o => o.value === sortBy)?.label ?? t('sort.trending'), ROLE_OPTIONS.find(o => o.value === role)?.label, affiliation === 'group' ? t('inGroup') : affiliation === 'solo' ? t('solo') : undefined, letter ? t('letterLabel', { letter }) : undefined, search ? `“${search}”` : undefined].filter(Boolean).join(' · ')
    const consultaAtual = new URLSearchParams()
    if (search) consultaAtual.set('search', search)
    if (role) consultaAtual.set('role', role)
    if (affiliation) consultaAtual.set('affiliation', affiliation)
    if (letter) consultaAtual.set('letter', letter)
    if (sortBy !== 'trending') consultaAtual.set('sortBy', sortBy)
    if (currentPage > 1) consultaAtual.set('page', String(currentPage))
    const hrefAtual = consultaAtual.toString() ? `${pathname}?${consultaAtual}` : pathname
    const contexto = {
        href: hrefAtual,
        rotulo,
        inicio: (currentPage - 1) * perPage + 1,
        total,
        itens: artists.map(a => ({
            slug: a.slug,
            nome: stripHtml(a.title.rendered),
            foto: getWPImage(a._embedded, a.featured_image_url)?.src ?? null,
            papel: (a.acf?.roles as string[] | undefined)?.map(r => labels.role(r, a.acf?.gender))[0] ?? null,
        })),
    }

    const aba = (ativo: boolean) =>
        `flex h-9 shrink-0 items-center px-3.5 text-[14px] font-semibold transition-colors ${ativo ? 'bg-foreground text-background' : 'text-foreground-subtle hover:text-foreground'}`
    const seletor = 'h-11 min-w-0 flex-1 border border-border-strong bg-background px-3 py-0 text-[14px] leading-none text-foreground-subtle lg:h-9 lg:w-[176px] lg:flex-none'
    const proximaPagina = currentPage < totalPages ? buildHref({ page: String(currentPage + 1) }) : null

    return (
        <>
            {/* Chaves iguais ao SearchParams de `ArtistsPage`. */}
            <RastreioDeFiltros listagem="artistas" filtros={['search', 'page', 'role', 'affiliation', 'letter', 'sortBy', 'group']} />
            <SalvarContextoLista contexto={contexto} />
            <JsonLd data={{
                '@context': 'https://schema.org',
                '@type': 'CollectionPage',
                name: `${t('schemaName')} | ${SITE_NAME}`,
                description: t('schemaDescription'),
                url: `${SITE_URL}${emPt ? '' : `/${locale}`}/artists`,
                inLanguage: LOCALE_META[locale].htmlLang,
                publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
            }} />

            {/* ── Topo: título, busca e atalhos por atuação numa faixa só ── */}
            <section className="page-wrap pb-2 pt-3 sm:pt-7" data-bloco="lista-topo">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:flex-nowrap lg:gap-7">
                    <h1 className={`${SERIF} whitespace-nowrap max-sm:sr-only text-[26px] font-bold leading-none sm:text-[44px]`}>
                        {t('heading')}<span className="sr-only">{t('headingSr')}</span><span className="text-accent">.</span>
                        <span className="ml-3.5 font-sans text-[13px] font-semibold text-muted max-sm:hidden sm:text-[14px]">{numero(total)}</span>
                    </h1>
                    <BuscaRecolhivel rotulo={t('searchAria')} aberta={Boolean(searchVal)} className="min-w-0 flex-1 lg:contents">
                        <div className="flex h-11 min-w-0 flex-1 items-center gap-2 border border-border-strong bg-surface px-3 sm:h-12 sm:gap-3 sm:px-4 transition-colors focus-within:border-foreground lg:max-w-[560px] lg:flex-1">
                        <Search className="h-[18px] w-[18px] shrink-0 text-muted" />
                        <input
                            ref={campoBusca}
                            type="text"
                            value={searchVal}
                            onChange={e => setSearchVal(e.target.value)}
                            placeholder={t('searchPlaceholder')}
                            aria-label={t('searchAria')}
                            className="min-w-0 flex-1 input-embutido border-0 bg-transparent p-0 text-[15px] text-foreground shadow-none placeholder:text-muted focus:outline-hidden"
                        />
                        {hasActive && (
                            <button type="button" onClick={clear} className="flex h-7 shrink-0 items-center justify-center bg-background px-2 text-[11px] font-bold text-muted hover:text-foreground" aria-label={t('clearFilters')}>
                                <X className="h-3 w-3" /><span className="ml-1 hidden sm:inline">{t('clear')}</span>
                            </button>
                        )}
                    </div>
                    </BuscaRecolhivel>
                    <div className="flex gap-2 overflow-x-auto max-sm:order-2 max-sm:-mr-4 max-sm:min-w-0 max-sm:flex-1 max-sm:pr-4 sm:max-lg:-mx-4 sm:max-lg:basis-[calc(100%+2rem)] sm:max-lg:px-4 max-sm:[&>*]:text-[13px] lg:ml-auto lg:overflow-visible" role="group" aria-label={t('shortcutsAria')}>
                        <button type="button" onClick={() => setRoleVal('')} aria-pressed={roleVal === ''} className={chipListagem(roleVal === '')}>{t('all')}</button>
                        {ROLE_OPTIONS.map(o => (
                            <button key={o.value} type="button" onClick={() => setRoleVal(roleVal === o.value ? '' : o.value)} aria-pressed={roleVal === o.value} className={chipListagem(roleVal === o.value)}>{o.label}</button>
                        ))}
                    </div>
                </div>
            </section>

            {(inicio || grupoAtivo) && gruposEmAlta.length >= 4 && (
                <nav className="page-wrap pb-1 pt-1.5" aria-label={t('byGroupAria')} data-bloco="lista-por-grupo">
                    <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
                        <span className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{t('byGroup')}</span>
                        {/* Filtra a própria lista (?group=slug); tocar de novo no grupo ativo volta à lista inteira. */}
                        {[...(grupoAtivo && !gruposEmAlta.some(g => g.slug === grupoAtivo.slug) ? [grupoAtivo] : []), ...gruposEmAlta].map(g => {
                            const ativo = grupoAtivo?.slug === g.slug
                            return (
                                <Link key={g.slug} href={ativo ? pathname : `${pathname}?group=${g.slug}`} aria-current={ativo ? 'true' : undefined} scroll={false}
                                    className={`touch-target flex h-8 shrink-0 items-center rounded-full border px-3 text-[12px] font-bold transition-colors ${ativo ? 'border-accent bg-accent text-[#0d0b0f]' : 'border-border text-foreground hover:border-accent/60'}`}>{g.nome}</Link>
                            )
                        })}
                    </div>
                </nav>
            )}

            {inicio && <ContinueDeOndeParou textos={{ titulo: t('continueTitle'), limpar: t('clear') }} />}
            <EmAlta artistas={emAltaArtistas} verTodos="#diretorio" grupos={grupos} />
            {inicio && ADSENSE.slots.leaderboard && (
                <div className="page-wrap pb-8 max-sm:hidden">
                    <AdSlotInline slot={ADSENSE.slots.leaderboard} layout="topo" analyticsPlacement="artists_apos_destaque" mediaQuery="(min-width: 640px)" />
                </div>
            )}
            {/* Celular: um anúncio só nesta posição (dono, 2026-12-04). Sem preenchimento o bloco some inteiro;
                nome próprio para medir o preenchimento, que era de 19–30% em 2026-11-18. */}
            {inicio && ADSENSE.slots.inline && (
                <div className="page-wrap sm:hidden">
                    <AdSlotInline slot={ADSENSE.slots.inline} layout="feed" analyticsPlacement="artists_celular" mediaQuery="(max-width: 639px)" />
                </div>
            )}
            {inicio && <AniversariosSemana itens={aniversarios} />}

            {/* ── Diretório completo ───────────────────────────────── */}
            <section id="diretorio" className="scroll-mt-24 border-t border-border/70 pb-10 pt-8 sm:pt-9">
                <div className="page-wrap">
                    <h2 className={`${SERIF} text-[28px] font-semibold leading-tight sm:text-[38px]`}>{grupoAtivo ? t('groupMembers', { group: grupoAtivo.nome }) : t('allArtists')}</h2>
                    {grupoAtivo && <Link href={`/groups/${grupoAtivo.slug}`} className="mt-2 inline-block text-[14px] font-semibold text-accent">{t('groupPage')}</Link>}
                </div>

                <div className="page-wrap">
                    {!grupoAtivo && <>
                    {/* No celular a ordenação acompanha a rolagem, logo abaixo do cabeçalho (que some ao descer e volta ao subir:
                        --site-header-offset). "Filtrar" leva de volta à busca e aos atalhos do topo. */}
                    <div className="mt-6 flex flex-col gap-3 border-y border-border/70 py-3 max-lg:contents lg:h-14 lg:flex-row lg:items-center lg:justify-between lg:py-0">
                        <div data-bloco="lista-ordenacao" className="max-lg:sticky max-lg:z-30 max-lg:-mx-4 max-lg:mt-6 max-lg:flex max-lg:items-center max-lg:gap-2 max-lg:border-y max-lg:border-border/70 max-lg:bg-background max-lg:px-4 max-lg:py-2 max-lg:transition-[top] max-lg:duration-200 motion-reduce:transition-none lg:contents" style={{ top: 'calc(var(--site-header-h, 0px) + var(--site-header-offset, 0px))' }}>
                        <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto lg:flex-none" role="group" aria-label={t('sortAria')}>
                            {SORT_OPTIONS.map(o => (
                                <button key={o.value} type="button" onClick={() => setSortVal(o.value)} aria-pressed={sortVal === o.value} className={aba(sortVal === o.value)}>{o.label}</button>
                            ))}
                        </div>
                            <button type="button" onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); campoBusca.current?.focus({ preventScroll: true }) }}
                                className="touch-target flex h-9 shrink-0 items-center gap-1.5 border border-border-strong px-3 text-[13px] font-semibold text-foreground lg:hidden">
                                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />{t('filter')}
                            </button>
                        </div>
                        {/* A atuação já se escolhe nos atalhos do topo; aqui fica só o que eles não cobrem. */}
                        <div className="flex gap-2 max-lg:mt-3">
                            <select value={affiliationVal} onChange={e => setAffiliationVal(e.target.value)} aria-label={t('affAria')} className={seletor}>
                                <option value="">{t('affAll')}</option>
                                <option value="group">{t('inGroup')}</option>
                                <option value="solo">{t('solo')}</option>
                            </select>
                        </div>
                    </div>

                    {/* Índice A–Z: só as letras, sem contagem. No celular aparece só na aba A–Z ou com letra escolhida;
                        nas outras ordens era uma linha a mais antes da grade. */}
                    <div className={`-mx-4 mt-4 gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:flex lg:justify-between lg:gap-0 lg:px-0 ${sortVal === 'name' || letter ? 'flex' : 'hidden'}`} aria-label={t('azAria')}>
                        {ALPHA.map(L => {
                            const count = letterCounts[L] ?? 0
                            const active = letter === L
                            // Se o endpoint de contagens falhar, mantém as letras navegáveis.
                            const disabled = hasLetterCounts && count === 0
                            return (
                                <Link key={L} href={disabled ? '#' : buildHref({ letter: active ? undefined : L, page: '1' })} aria-disabled={disabled}
                                    className={`touch-target flex h-11 w-10 shrink-0 items-center justify-center border text-[14px] font-bold transition-colors lg:h-9 lg:w-8 lg:border-transparent lg:text-[15px] ${
                                        active ? 'border-accent bg-accent text-[#0d0b0f]' : disabled ? 'border-border/60 text-muted/30 cursor-default' : 'border-border text-foreground hover:border-accent/60'
                                    }`}>
                                    {L}
                                </Link>
                            )
                        })}
                    </div>

                    </>}

                    {letter && (
                        <div className="flex items-baseline gap-5 pt-8">
                            <span className={`${SERIF} text-[72px] font-black leading-[0.85] tracking-[-0.06em] text-accent sm:text-[88px]`}>{letter}</span>
                            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted">{t('letterLine', { count: numero(letterCounts[letter] ?? total), letter })}</p>
                        </div>
                    )}

                    <div className="mt-6 sm:mt-7">
                        {artists.length === 0 ? (
                            <EmptyState
                                icon={<Mic2 size={48} />}
                                title={t('emptyTitle')}
                                description={search ? t('emptySearch', { query: search }) : letter ? t('emptyLetter', { letter }) : t('emptyNone')}
                                actionHref="/artists"
                                actionLabel={t('emptyAction')}
                            />
                        ) : (
                            // Fatias de 12: fecham as fileiras de 2, 3, 4 e 6 colunas, então o anúncio entre elas
                            // nunca deixa célula vazia. Um invólucro só, para a posição do card não reiniciar em cada fatia.
                            <div data-bloco="listagem-artistas" className="contents">
                                {(() => {
                                    const FATIA = 12
                                    const fatias: WPArtist[][] = []
                                    for (let i = 0; i < grade.length; i += FATIA) fatias.push(grade.slice(i, i + FATIA))
                                    let deslocamento = emAltaArtistas.length
                                    let anuncios = 0
                                    return fatias.map((fatia, b) => {
                                        const base = deslocamento
                                        deslocamento += fatia.length
                                        const comAnuncio = b > 0 && anuncios < 3 && !!ADSENSE.slots.inline
                                        if (comAnuncio) anuncios++
                                        const recolhida = b >= 2 && !gradeInteira
                                        return (
                                            <div key={`fatia-${b}`} className={recolhida ? 'max-sm:hidden' : undefined}>
                                                {b === 1 && emPt && shopProducts.length > 0 && (
                                                    <LojaEmLinha bloco="listagem-artistas-loja" products={shopProducts} title={t('shopTitle')} contexto="listagem:artistas:grade" className="my-7 sm:my-9" />
                                                )}
                                                {comAnuncio && (
                                                    <div className="my-7 max-sm:hidden sm:my-9">
                                                        <AdSlotInline slot={ADSENSE.slots.inline} layout="feed" analyticsPlacement="artists_grid" mediaQuery="(min-width: 640px)" />
                                                    </div>
                                                )}
                                                <div className={`grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-6 md:grid-cols-4 lg:grid-cols-6 ${b > 0 ? (comAnuncio ? 'max-sm:mt-5' : 'mt-5 sm:mt-6') : ''}`}>
                                                    {fatia.map((a, i) => (
                                                        <ArtistCard key={a.id} artist={a} priority={base + i < 8} variant="diretorio" grupoNome={grupoDe(a, grupos)}
                                                            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 16vw" />
                                                    ))}
                                                </div>
                                            </div>
                                        )
                                    })
                                })()}
                            </div>
                        )}
                    </div>

                    {!gradeInteira && grade.length > 24 && (
                        <div className="mt-8 sm:hidden">
                            <button type="button" onClick={() => setGradeInteira(true)} className="touch-target flex h-[52px] w-full items-center justify-center border border-accent px-8 text-[15px] font-bold text-accent hover:bg-accent/10">
                                {t('seeMore', { count: numero(grade.length - 24) })}
                            </button>
                        </div>
                    )}
                    {proximaPagina && (
                        <div className={`mt-10 flex justify-center ${!gradeInteira && grade.length > 24 ? 'max-sm:hidden' : ''}`}>
                            <Link href={proximaPagina} className="touch-target flex h-[52px] w-full items-center justify-center border border-accent px-8 text-[15px] font-bold text-accent hover:bg-accent/10 sm:w-auto">
                                {t('seeMore', { count: numero(perPage) })}
                            </Link>
                        </div>
                    )}
                    <Pagination currentPage={currentPage} totalPages={totalPages} buildHref={(page) => buildHref({ page: String(page) })} />
                </div>
            </section>

            {/* A loja aparece uma vez só, dentro da grade (depois dos 12 primeiros); a vitrine do fim da página repetia os mesmos produtos. */}

            {inicio && emPt && <QuizWidget category="k-pop" title={t('quizTitle')} description={t('quizText')} />}

            {/* ── Continue explorando ─────────────────────────────── */}
            <section className="border-t border-border bg-surface/60 py-9 sm:py-11" data-bloco="lista-explorar">
                <div className="page-wrap">
                    <h2 className={`${SERIF} text-[26px] font-semibold leading-tight sm:text-[34px]`}>{t('keepExploring')}</h2>
                    <ul className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4">
                        {[[t('linkGroups'), '/groups'], [t('linkAgencies'), '/agencies'], [t('linkBirthdays'), '/artists/birthdays']].map(([nome, href], i) => (
                            <li key={href}>
                                <Link href={href} data-posicao={i + 1} className={`block border border-border px-[18px] py-5 hover:border-accent/60 sm:px-6 sm:py-7 ${SERIF} text-[22px] sm:text-[26px]`}>{nome} →</Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        </>
    )
}
