import { getTranslations } from 'next-intl/server'
import Link from '@/components/i18n/LocalizedLink'
import { LinkDaAgenda } from '@/components/agenda/LinkDaAgenda'
import type { Locale } from '@/lib/i18n/config'
import { intlLocale } from '@/lib/i18n/format'
import { dataCurta } from '@/lib/events/datas'
import { lugarNoIdioma } from '@/lib/events/lugares'
import { eDeShow, eventosDoArtigo, hojeNoBrasil, porVir, type EventoDaAgenda } from '@/lib/events/agenda'
import { getEventos } from '@/lib/wordpress/events'

const NA_LISTA = 5
// Curta, sem "de": a data longa quebrava em duas linhas na coluna.
const dia = (data: string, intl: string) => `${Number(data.slice(8))} ${dataCurta(data, intl).slice(3)} ${data.slice(0, 4)}`

type Traduz = (chave: string, valores?: Record<string, string | number>) => string

/** Os do Brasil vêm sempre; o resto completa a lista pela data. A ordem continua sendo a do calendário. */
export function escolherShows(eventos: EventoDaAgenda[], quantos = NA_LISTA): EventoDaAgenda[] {
    const brasil = eventos.filter(e => e.brasil)
    const fora = eventos.filter(e => !e.brasil).slice(0, Math.max(0, quantos - brasil.length))
    return eventos.filter(e => brasil.includes(e) || fora.includes(e))
}

export function ListaDeShows({ eventos, locale, t, semMateria, escolhidos = false }: { eventos: EventoDaAgenda[]; locale: Locale; t: Traduz; semMateria?: string; escolhidos?: boolean }) {
    const intl = intlLocale(locale)
    const onde = escolhidos ? 'artigo' : 'ficha'
    if (eventos.length === 0) return null
    return (
        <section id={escolhidos ? undefined : 'shows'} className={escolhidos ? 'mt-10' : 'page-wrap scroll-mt-28 py-8 max-md:py-5'} data-bloco={escolhidos ? 'artigo-shows' : 'grupo-shows'}>
            <h2 className={`font-[family-name:var(--font-playfair)] font-semibold leading-[1.05] ${escolhidos ? "text-[24px] sm:text-[28px]" : "text-[28px] sm:text-[38px]"}`}>{t("upcomingShows")}</h2>
            <ul className="mt-4 divide-y divide-border border-y border-border">
                {(escolhidos ? eventos : escolherShows(eventos)).map(e => (
                    <li key={e.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3">
                        <span className="w-32 shrink-0 font-mono text-xs font-black uppercase">{dia(e.inicio, intl)}</span>
                        <span className="font-semibold">{lugarNoIdioma(e.cidade, locale)}</span>
                        {e.venda && <span className="rounded-full border border-border-strong px-2 py-0.5 text-[11px] font-bold">{t(`sales.${e.venda}`)}</span>}
                        {e.ingressos && e.venda !== 'esgotada' && <LinkDaAgenda href={e.ingressos} externo acao="ingressos" onde={onde} tipo={e.tipo} className="text-[12px] font-bold underline">{t('tickets')}</LinkDaAgenda>}
                        {e.brasil && <span className="rounded-full bg-foreground px-2 py-0.5 text-[11px] font-bold text-background">{t('inBrazilShort')}</span>}
                        <span className="text-sm text-muted-foreground">{[e.local, e.fonte && t('source', { nome: e.fonte })].filter(Boolean).join(' · ')}</span>
                        {e.materia && e.materia !== semMateria && <LinkDaAgenda href={`/blog/${e.materia}`} acao="materia" onde={onde} tipo={e.tipo} className="text-[12px] font-bold underline">{t('readArticle')}</LinkDaAgenda>}
                    </li>
                ))}
            </ul>
            <Link href="/calendario" className="mt-3 inline-block text-sm font-semibold underline">
                {eventos.length > NA_LISTA ? t('seeFullAgendaMany', { count: eventos.length }) : t('seeFullAgenda')}
            </Link>
        </section>
    )
}

/** Sem data por vir, a ficha do grupo não ganha seção nenhuma. */
/** No fim de um artigo: as datas ligadas a ele ou, num artigo de um grupo só, as próximas daquele grupo. */
export async function AgendaDoArtigo({ slug, grupoIds, locale }: { slug: string; grupoIds: number[]; locale: Locale }) {
    const eventos = eventosDoArtigo((await getEventos()).filter(eDeShow), slug, grupoIds, hojeNoBrasil())
    if (eventos.length === 0) return null
    const t = await getTranslations({ locale, namespace: 'client.agenda' })
    return <ListaDeShows eventos={eventos} locale={locale} t={t as unknown as Traduz} semMateria={slug} escolhidos />
}

export async function ProximosShows({ grupoId, locale }: { grupoId: number; locale: Locale }) {
    const t = await getTranslations({ locale, namespace: 'client.agenda' })
    return <ListaDeShows eventos={porVir(await getEventos(), hojeNoBrasil()).filter(e => e.grupoId === grupoId && eDeShow(e))} locale={locale} t={t as unknown as Traduz} />
}
