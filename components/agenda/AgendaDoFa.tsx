'use client'

import { LinkExterno } from '@/components/ui/LinkExterno'
import { useRef, useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import Link from '@/components/i18n/LocalizedLink'
import type { Locale } from '@/lib/i18n/config'
import { intlLocale } from '@/lib/i18n/format'
import { arquivoDeCalendario, eDeShow, faltam, hojeNoBrasil, porVir, quandoDe, type EventoDaAgenda, type GrupoDaAgenda } from '@/lib/events/agenda'
import { dataCurta, dataLonga, diasDaSemana, mesCurto, mesEAno } from '@/lib/events/datas'
import { lugarNoIdioma } from '@/lib/events/lugares'
import { trackAgendaAcao } from '@/lib/analytics'
import { horaParaOLeitor } from '@/lib/events/hora'
import { CHAVE_GRUPOS_VISTOS, lerGruposVistos, ordenarPorVisita } from '@/lib/events/meus-grupos'

interface Props {
    eventos: EventoDaAgenda[]
    grupos: GrupoDaAgenda[]
    hojeDoServidor: string
    /** Na página de calendário: soma o mês e a lista inteira ao ingresso e ao trajeto. */
    completa?: boolean
}

// Cor do grupo dentro da agenda: pela ordem de chegada, sempre a mesma na página.
const CORES = ['#c4123f', '#2f6fed', '#a8650a', '#7b3fd0', '#0f8a6b']
const semAssinatura = () => () => {}

/** Os grupos que o leitor visitou ficam só neste navegador; o evento `storage` avisa quando outra aba muda a lista. */
function assinarVisitas(aviso: () => void) {
    const ouvir = (e: StorageEvent) => { if (e.key === CHAVE_GRUPOS_VISTOS) aviso() }
    window.addEventListener('storage', ouvir)
    return () => window.removeEventListener('storage', ouvir)
}
const visitasBrutas = () => window.localStorage.getItem(CHAVE_GRUPOS_VISTOS) ?? ''
const semVisitas = () => ''
const fusoDoLeitor = () => Intl.DateTimeFormat().resolvedOptions().timeZone
const fusoDoServidor = () => ''

function baixarNoCalendario(e: EventoDaAgenda, grupo: string, cidadeCurta: string, em: string) {
    const url = URL.createObjectURL(new Blob([arquivoDeCalendario({ ...e, cidade: cidadeCurta }, grupo, em)], { type: 'text/calendar' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${grupo}-${cidadeCurta}.ics`.toLowerCase().replace(/\s+/g, '-')
    a.click()
    URL.revokeObjectURL(url)
}

export function AgendaDoFa({ eventos, grupos, hojeDoServidor, completa = false }: Props) {
    const t = useTranslations('client.agenda')
    const locale = useLocale() as Locale
    const intl = intlLocale(locale)
    const curta = (d: string) => dataCurta(d, intl)
    const longa = (d: string) => dataLonga(d, intl)
    // Lançamento e estreia não têm cidade: no lugar dela vai o nome do evento (ou o tipo, se não houver nome).
    const fusoLeitor = useSyncExternalStore(semAssinatura, fusoDoLeitor, fusoDoServidor)
    // "18:00 em Seul": a hora do local; e, se for outra no relógio do leitor, a dele também.
    const horaDe = (e: EventoDaAgenda) => {
        if (!e.hora || !e.fuso) return ''
        const h = horaParaOLeitor(e.inicio, e.hora, e.fuso, fusoLeitor, intl)
        if (!h || h.igual) return e.hora
        const dia = h.dia === 0 ? '' : ` ${t(h.dia < 0 ? 'dayBefore' : 'dayAfter')}`
        return `${e.hora} · ${t('inYourTime', { hora: h.leitor })}${dia}`
    }
    // Estreia: "Série · com Jeongyeon"; o que não tem formato nem elenco cai no tipo.
    const sobreAObra = (e: EventoDaAgenda) => [e.formato && t(`formats.${e.formato}`), e.elenco && t('withCast', { nomes: e.elenco })].filter(Boolean).join(' · ')
    const rotuloSemCidade = (e: EventoDaAgenda) => e.titulo || t(`types.${e.tipo ?? 'outro'}`)
    const cidadeCurta = (e: EventoDaAgenda) => e.cidade ? lugarNoIdioma(e.cidade.split(',')[0], locale) : rotuloSemCidade(e)
    const cidadeInteira = (e: EventoDaAgenda) => e.cidade ? lugarNoIdioma(e.cidade, locale) : rotuloSemCidade(e)
    const quando = (e: EventoDaAgenda, h: string) => {
        const q = quandoDe(e, h)
        if (q.tipo === 'dias') return t('when.inDays', { n: q.n })
        return t(q.tipo === 'hoje' ? 'when.today' : q.tipo === 'andamento' ? 'when.ongoing' : 'when.tomorrow')
    }
    // A página fica em cache: quem conta os dias é o relógio de quem lê.
    const hoje = useSyncExternalStore(semAssinatura, () => hojeNoBrasil(), () => hojeDoServidor)
    const futuros = porVir(eventos, hoje)
    const visitasTexto = useSyncExternalStore(assinarVisitas, visitasBrutas, semVisitas)
    const vistos = lerGruposVistos(visitasTexto ? { getItem: () => visitasTexto } : null)
    const [soMeus, setSoMeus] = useState(false)
    const todosComData = ordenarPorVisita(
        grupos.filter(g => futuros.some(e => e.grupoId === g.id))
            .sort((a, b) => futuros.findIndex(e => e.grupoId === a.id) - futuros.findIndex(e => e.grupoId === b.id)),
        vistos,
    )
    const meus = todosComData.filter(g => vistos.includes(g.id))
    const filtrando = soMeus && meus.length > 0
    const comData = filtrando ? meus : todosComData
    // Abre em quem o leitor já visitou; sem histórico, em quem tem show no Brasil.
    const preferido = comData.find(g => vistos.includes(g.id)) ?? comData.find(g => futuros.some(e => e.grupoId === g.id && e.brasil)) ?? comData[0]
    const [escolhido, setEscolhido] = useState<number | null>(null)
    const [aberto, setAberto] = useState<number | null>(null)
    const [mesEscolhido, setMes] = useState('')
    const [todas, setTodas] = useState(false)
    const trilho = useRef<HTMLDivElement>(null)

    if (!preferido) return null
    const grupo = comData.find(g => g.id === escolhido) ?? preferido
    const cor = CORES[comData.indexOf(grupo) % CORES.length]
    const doGrupo = futuros.filter(e => e.grupoId === grupo.id)
    const noBrasil = doGrupo.find(e => e.brasil)
    const destaque = noBrasil ?? doGrupo[0]
    const proxima = doGrupo[0]
    const parada = doGrupo.find(e => e.id === aberto)
    const mes = mesEscolhido || (parada ?? proxima).inicio.slice(0, 7)
    const dias = faltam(destaque.inicio, hoje)

    const onde = completa ? 'calendario' : 'blog'
    const medir = (acao: Parameters<typeof trackAgendaAcao>[0]['acao'], e?: EventoDaAgenda) => trackAgendaAcao({ acao, onde, grupo: grupo.slug, tipo: e?.tipo ?? 'show' })
    const acoes = (e: EventoDaAgenda, escuro: boolean) => (
        <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { medir('calendario', e); baixarNoCalendario(e, grupo.nome, cidadeCurta(e), t('calendarIn')) }} className="min-h-10 rounded-full px-4 text-[12.5px] font-extrabold text-white" style={{ background: cor }}>{t('myCalendar')}</button>
            {e.ingressos && e.venda !== 'esgotada' && <LinkExterno tipo="nofollow" href={e.ingressos} onClick={() => medir('ingressos', e)} className={`flex min-h-10 items-center rounded-full border px-4 text-[12.5px] font-extrabold ${escuro ? 'border-white/30 text-white' : 'border-border-strong'}`}>{t('tickets')}</LinkExterno>}
            {e.materia && <Link href={`/blog/${e.materia}`} onClick={() => medir('materia', e)} className={`flex min-h-10 items-center rounded-full border px-4 text-[12.5px] font-extrabold ${escuro ? 'border-white/30 text-white' : 'border-border-strong'}`}>{t('readArticle')}</Link>}
        </div>
    )

    function trocar(id: number) {
        trackAgendaAcao({ acao: 'trocar_grupo', onde, grupo: comData.find(g => g.id === id)?.slug })
        setEscolhido(id)
        setAberto(null)
        setMes('')
        if (trilho.current) trilho.current.scrollLeft = 0
    }

    function abrirPeloCalendario(e: EventoDaAgenda) {
        setAberto(e.id)
        setMes(e.inicio.slice(0, 7))
        document.getElementById(`parada-${e.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }

    const mudarMes = (n: number) => {
        const [a, m] = mes.split('-').map(Number)
        setMes(new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 7))
    }
    const [ano, numeroDoMes] = mes.split('-').map(Number)
    const vazios = new Date(Date.UTC(ano, numeroDoMes - 1, 1)).getUTCDay()
    const diasDoMes = new Date(Date.UTC(ano, numeroDoMes, 0)).getUTCDate()

    return (
        <section data-bloco="agenda-do-fa" aria-label={t('label')} className="min-w-0">
            <div className="flex flex-wrap items-end justify-between gap-3 border-t-2 pt-3" style={{ borderColor: cor }}>
                <div>
                    <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-muted">{t('label')}</p>
                    <h2 className="font-[family-name:var(--font-playfair)] text-[28px] font-black leading-tight sm:text-[34px]">{t('heading')}</h2>
                </div>
                {!completa && <Link href="/calendario" className="text-[13px] font-extrabold" style={{ color: cor }}>{t('fullLink')}</Link>}
            </div>

            {meus.length > 0 && meus.length < todosComData.length && (
                <button type="button" aria-pressed={filtrando} onClick={() => { medir(filtrando ? 'todos_os_grupos' : 'so_meus'); setSoMeus(!filtrando) }} className="mt-2 min-h-9 rounded-full border border-border-strong px-3 text-[12px] font-extrabold" style={filtrando ? { background: cor, color: '#fff', borderColor: cor } : undefined}>
                    {filtrando ? t('allGroups') : t('onlyMine')}
                </button>
            )}
            <div className="mt-3 flex gap-4 overflow-x-auto p-1" role="group" aria-label={t('chooseGroup')}>
                {comData.map(g => {
                    const ativo = g.id === grupo.id
                    return (
                        <button key={g.id} type="button" aria-pressed={ativo} onClick={() => trocar(g.id)} className={`flex shrink-0 flex-col items-center gap-1.5 text-[11px] font-extrabold transition-opacity ${ativo ? '' : 'opacity-55'}`}>
                            <span className="relative block h-16 w-16 overflow-hidden rounded-full border-2 border-[var(--color-bg)] bg-border" style={ativo ? { outline: `3px solid ${cor}` } : undefined}>
                                {g.foto && <Image src={g.foto} alt="" fill sizes="64px" className="object-cover" />}
                            </span>
                            {g.nome}
                        </button>
                    )
                })}
            </div>

            <div className="mt-3 grid overflow-hidden rounded-[22px] bg-[#17101f] text-white md:grid-cols-[minmax(0,340px)_minmax(0,1fr)_160px]">
                <div className="relative min-h-[180px] md:min-h-[230px]">
                    {grupo.foto && <Image src={grupo.foto} alt={grupo.nome} fill sizes="(min-width: 768px) 340px, 100vw" className="object-cover object-[center_25%]" />}
                    <span className="absolute left-3 top-3 rounded-full px-3 py-1.5 text-[11px] font-black" style={{ background: cor }}>{noBrasil ? t('inBrazil') : eDeShow(destaque) ? t('nextStop') : t('nextDate')}</span>
                </div>
                <div className="min-w-0 p-4 sm:p-5">
                    <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-white/70">{grupo.nome}</p>
                    <p className="mt-1.5 font-[family-name:var(--font-playfair)] text-[30px] font-black leading-tight sm:text-[36px]">{cidadeCurta(destaque)}</p>
                    <p className="text-[13px] text-white/70">{eDeShow(destaque) ? destaque.local : sobreAObra(destaque) || t(`types.${destaque.tipo ?? 'outro'}`)}</p>
                    <p className="my-3 text-[15px] font-extrabold">{longa(destaque.inicio)}{horaDe(destaque) && ` · ${horaDe(destaque)}`}</p>
                    {acoes(destaque, true)}
                </div>
                <div className="flex items-center justify-center gap-3 border-t-[3px] border-dashed border-[var(--color-bg)] p-2 md:flex-col md:gap-1 md:border-l-[3px] md:border-t-0" style={{ background: `linear-gradient(160deg, ${cor}, #2a0f52)` }}>
                    {dias > 0 ? (
                        <>
                            <span className="text-[11px] font-black tracking-[0.18em]">{dias === 1 ? t('left1') : t('leftN')}</span>
                            <strong className="font-[family-name:var(--font-playfair)] text-[34px] leading-none md:text-[58px]">{dias}</strong>
                            <span className="text-[11px] font-black tracking-[0.18em]">{dias === 1 ? t('day1') : t('dayN')}</span>
                        </>
                    ) : <strong className="font-[family-name:var(--font-playfair)] text-[34px]">{t('today')}</strong>}
                </div>
            </div>

            <div className="mb-2 mt-6 flex items-center justify-between">
                <p className="font-mono text-[11px] font-black uppercase tracking-[0.16em] text-muted">{t(doGrupo.some(eDeShow) ? 'onTheRoad' : 'onTheAgenda', { count: doGrupo.length })}</p>
                <div className="flex gap-1.5">
                    {[-1, 1].map(n => (
                        <button key={n} type="button" aria-label={n < 0 ? t('back') : t('forward')} onClick={() => trilho.current?.scrollBy({ left: n * trilho.current.clientWidth * 0.7, behavior: 'smooth' })}
                            className="h-9 w-9 rounded-full border border-border-strong">{n < 0 ? '‹' : '›'}</button>
                    ))}
                </div>
            </div>
            <div ref={trilho} className="overflow-x-auto rounded-2xl bg-surface">
                <ol className="flex w-max min-w-full px-2 py-3">
                    {doGrupo.map((e, i) => {
                        const eProxima = e.id === proxima.id
                        return (
                            <li key={e.id} id={`parada-${e.id}`} className="w-24 shrink-0 sm:w-28">
                                <button type="button" aria-expanded={aberto === e.id} onClick={() => setAberto(aberto === e.id ? null : e.id)} className="block w-full rounded-xl py-1 text-center"
                                    style={aberto === e.id ? { background: `${cor}1f` } : undefined}>
                                    <span className="block font-mono text-[10.5px] font-extrabold uppercase text-muted">{curta(e.inicio)}</span>
                                    <span className="relative block h-7">
                                        <span aria-hidden className={`absolute top-3 h-1 ${i === 0 ? 'left-1/2' : 'left-0'} ${i === doGrupo.length - 1 ? 'right-1/2' : 'right-0'}`} style={{ background: `${cor}40` }} />
                                        {e.brasil
                                            ? <span aria-label={t('inBrazilShort')} className="relative text-[18px]">🇧🇷</span>
                                            : <span aria-hidden className={`relative top-1.5 mx-auto block h-4 w-4 rounded-full border-[3px] bg-surface ${eProxima ? 'motion-safe:animate-pulse' : ''}`} style={{ borderColor: cor, background: eProxima ? cor : undefined }} />}
                                    </span>
                                    <span className="block truncate px-1 text-[12px] font-bold">{cidadeCurta(e)}</span>
                                </button>
                            </li>
                        )
                    })}
                </ol>
            </div>
            {parada && (
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-l-4 bg-surface p-4" style={{ borderColor: cor }}>
                    <div className="min-w-0">
                        <p className="text-[18px] font-black">{cidadeInteira(parada)}{!eDeShow(parada) && <span className="ml-2 rounded-full border border-border-strong px-2 py-0.5 align-middle text-[11px] font-bold">{t(`types.${parada.tipo ?? 'outro'}`)}</span>}</p>
                        <p className="text-[12.5px] text-muted">{!eDeShow(parada) && sobreAObra(parada)}{!eDeShow(parada) && sobreAObra(parada) && ' · '}{parada.local}{parada.local ? ' · ' : ''}{longa(parada.inicio)}{horaDe(parada) && ` · ${horaDe(parada)}`}{parada.fim !== parada.inicio ? ` ${t('until')} ${longa(parada.fim)}` : ''}</p>
                        <p className="text-[12.5px] text-muted">{quando(parada, hoje)}{parada.venda ? ` · ${t(`sales.${parada.venda}`)}` : ''}{parada.fonte ? ` · ${t('source', { nome: parada.fonte })}` : ''}</p>
                    </div>
                    {acoes(parada, false)}
                </div>
            )}

            {completa && (
                <div className="mt-6 grid items-start gap-4 md:grid-cols-[320px_minmax(0,1fr)]">
                    <div className="rounded-2xl bg-[#17101f] p-4 text-white">
                        <div className="flex items-center justify-between">
                            <button type="button" aria-label={t('prevMonth')} onClick={() => mudarMes(-1)} className="h-8 w-8 rounded-full bg-white/10">‹</button>
                            <p className="font-[family-name:var(--font-playfair)] text-[19px] font-bold">{mesEAno(ano, numeroDoMes, intl)}</p>
                            <button type="button" aria-label={t('nextMonth')} onClick={() => mudarMes(1)} className="h-8 w-8 rounded-full bg-white/10">›</button>
                        </div>
                        <div className="mt-3 grid grid-cols-7 gap-1 text-center">
                            {diasDaSemana(intl).map((d, i) => <span key={i} className="text-[10px] font-extrabold text-white/50">{d}</span>)}
                            {Array.from({ length: vazios }, (_, i) => <span key={`v${i}`} />)}
                            {Array.from({ length: diasDoMes }, (_, i) => {
                                const data = `${mes}-${String(i + 1).padStart(2, '0')}`
                                const e = doGrupo.find(x => x.inicio <= data && x.fim >= data)
                                const classe = `flex aspect-square items-center justify-center rounded-full text-[12px] ${data === hoje ? 'outline outline-2 outline-white' : ''}`
                                return e
                                    ? <button key={data} type="button" aria-label={`${i + 1}: ${cidadeInteira(e)}`} onClick={() => abrirPeloCalendario(e)} className={`${classe} font-black`} style={{ background: cor }}>{i + 1}</button>
                                    : <span key={data} className={`${classe} text-white/65`}>{i + 1}</span>
                            })}
                        </div>
                    </div>
                    <div className="min-w-0">
                        <p className="font-mono text-[11px] font-black uppercase tracking-[0.16em] text-muted">{t('allDates', { count: futuros.length })}</p>
                        <ul className="mt-2">
                            {futuros.map((e, i) => {
                                const indice = comData.findIndex(g => g.id === e.grupoId)
                                return (
                                    // Todas ficam no HTML; o botão só mostra o resto.
                                    <li key={e.id} className={`items-center gap-3 border-b border-border py-2.5 ${!todas && i >= 6 ? 'hidden' : 'flex'}`}>
                                        <span className="w-12 shrink-0 border-r-[3px] pr-2 text-center" style={{ borderColor: CORES[indice % CORES.length] }}>
                                            <strong className="block font-[family-name:var(--font-playfair)] text-[22px] leading-none">{e.inicio.slice(8)}</strong>
                                            <span className="text-[10px] font-extrabold uppercase">{mesCurto(e.inicio, intl)}</span>
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-[10px] font-black tracking-wider" style={{ color: CORES[indice % CORES.length] }}>{comData[indice]?.nome}</span>
                                            <span className="block text-[14px] font-bold">{cidadeCurta(e)}</span>
                                            <span className="block truncate text-[11.5px] text-muted">{e.local}</span>
                                        </span>
                                        <span className="shrink-0 text-[11px] font-extrabold text-muted">{quando(e, hoje)}</span>
                                    </li>
                                )
                            })}
                        </ul>
                        {!todas && futuros.length > 6 && <button type="button" onClick={() => setTodas(true)} className="mt-3 min-h-11 w-full rounded-xl border text-[13px] font-extrabold" style={{ borderColor: cor }}>{t('seeAllDates', { count: futuros.length })}</button>}
                    </div>
                </div>
            )}
        </section>
    )
}
