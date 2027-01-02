'use client'

import { formatNumber } from '@/lib/i18n/format'
import { LOCALE_META, DEFAULT_LOCALE } from '@/lib/i18n/config'
import Link from '@/components/i18n/LocalizedLink'
import { usePathname } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { Mic2 } from 'lucide-react'
import { useCallback, useRef, useState, useEffect } from 'react'
import type { WPArtist } from '@/lib/wordpress/types'
import { Pagination } from '@/components/ui/Pagination'
import { Fragment } from 'react'
import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import { JsonLd } from '@/components/seo/JsonLd'
import { SITE_URL, SITE_NAME } from '@/lib/constants/site'
import { EmptyState } from '@/components/ui/EmptyState'
import { RastreioDeFiltros } from '@/components/analytics/RastreioDeFiltros'
import { ContinueDeOndeParou } from '@/components/artists/lista/ContinueDeOndeParou'
import { EmAlta } from '@/components/artists/lista/EmAlta'
import { TopoDaLista } from '@/components/artists/lista/TopoDaLista'
import { BarraDeOrdenacao } from '@/components/artists/lista/BarraDeOrdenacao'
import { AtalhosPorGrupo } from '@/components/artists/lista/AtalhosPorGrupo'
import { IndiceAZ } from '@/components/artists/lista/IndiceAZ'
import { GradeDoDiretorio } from '@/components/artists/lista/GradeDoDiretorio'
import { ContinueExplorando } from '@/components/artists/lista/ContinueExplorando'
import { SERIF } from '@/components/artists/lista/comum'
import { AniversariosSemana } from '@/components/artists/lista/AniversariosSemana'
import { SalvarContextoLista } from '@/components/artists/lista/SalvarContextoLista'
import { labelsFor } from '@/lib/i18n/labels'
import { tituloDe, imagemDe } from '@/lib/utils'
import type { AniversarianteSemana } from '@/lib/artists/aniversarios'
import { QuizWidget } from '@/components/quiz/QuizWidget'
import type { StoreProduct } from '@/lib/wordpress/store'
import { queryAtual } from '@/lib/listagem/query-atual'
import { consumirFocoBusca, navegarListagem } from '@/lib/listagem/navegar'

const SORT_VALUES = ['trending', 'popular', 'name', 'newest'] as const
const ROLE_VALUES = ['singer', 'actor', 'rapper', 'dancer', 'model'] as const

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
            nome: tituloDe(a),
            foto: imagemDe(a)?.src ?? null,
            papel: (a.acf?.roles as string[] | undefined)?.map(r => labels.role(r, a.acf?.gender))[0] ?? null,
        })),
    }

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
                url: `${SITE_URL}/${locale}/artists`,
                inLanguage: LOCALE_META[locale].htmlLang,
                publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
            }} />

            <TopoDaLista total={numero(total)} searchVal={searchVal} onBusca={setSearchVal} campoBusca={campoBusca} hasActive={hasActive} onLimpar={clear} roleVal={roleVal} onPapel={setRoleVal} papeis={ROLE_OPTIONS} t={t} />

            {(inicio || grupoAtivo) && gruposEmAlta.length >= 4 && (
                <AtalhosPorGrupo gruposEmAlta={gruposEmAlta} grupoAtivo={grupoAtivo} pathname={pathname} t={t} />
            )}


            {inicio && <ContinueDeOndeParou preferido="artista" />}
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
                    <h2 className={`${SERIF} text-sz-28 font-semibold leading-tight sm:text-[38px]`}>{grupoAtivo ? t('groupMembers', { group: grupoAtivo.nome }) : t('allArtists')}</h2>
                    {grupoAtivo && <Link href={`/groups/${grupoAtivo.slug}`} className="mt-2 inline-block text-sz-14 font-semibold text-accent">{t('groupPage')}</Link>}
                </div>

                <div className="page-wrap">
                    {!grupoAtivo && <>
                    {/* No celular a ordenação acompanha a rolagem, logo abaixo do cabeçalho (que some ao descer e volta ao subir:
                        --site-header-offset). "Filtrar" leva de volta à busca e aos atalhos do topo. */}
                    <BarraDeOrdenacao opcoes={SORT_OPTIONS} ordem={sortVal} onOrdem={v => setSortVal(v as typeof sortVal)} afiliacao={affiliationVal} onAfiliacao={setAffiliationVal} onFiltrar={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); campoBusca.current?.focus({ preventScroll: true }) }} t={t} />

                    {/* Índice A–Z: só as letras, sem contagem. No celular aparece só na aba A–Z ou com letra escolhida;
                        nas outras ordens era uma linha a mais antes da grade. */}
                    <IndiceAZ visivelNoCelular={sortVal === 'name' || !!letter} letter={letter} letterCounts={letterCounts} hasLetterCounts={hasLetterCounts} buildHref={buildHref} t={t} />

                    </>}

                    {letter && (
                        <div className="flex items-baseline gap-5 pt-8">
                            <span className={`${SERIF} text-[72px] font-black leading-[0.85] tracking-[-0.06em] text-accent sm:text-[88px]`}>{letter}</span>
                            <p className="font-mono text-sz-11 uppercase tracking-[0.06em] text-muted">{t('letterLine', { count: numero(letterCounts[letter] ?? total), letter })}</p>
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
                            <GradeDoDiretorio grade={grade} deslocamentoInicial={emAltaArtistas.length} gradeInteira={gradeInteira} emPt={emPt} shopProducts={shopProducts} grupos={grupos} t={t} />
                        )}
                    </div>

                    {!gradeInteira && grade.length > 24 && (
                        <div className="mt-8 sm:hidden">
                            <button type="button" onClick={() => setGradeInteira(true)} className="touch-target flex h-[52px] w-full items-center justify-center border border-accent px-8 text-sz-15 font-bold text-accent hover:bg-accent/10">
                                {t('seeMore', { count: numero(grade.length - 24) })}
                            </button>
                        </div>
                    )}
                    {proximaPagina && (
                        <div className={`mt-10 flex justify-center ${!gradeInteira && grade.length > 24 ? 'max-sm:hidden' : ''}`}>
                            <Link href={proximaPagina} className="touch-target flex h-[52px] w-full items-center justify-center border border-accent px-8 text-sz-15 font-bold text-accent hover:bg-accent/10 sm:w-auto">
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
            <ContinueExplorando t={t} />
        </>
    )
}
