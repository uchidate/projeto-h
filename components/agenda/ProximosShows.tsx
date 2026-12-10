import Link from '@/components/i18n/LocalizedLink'
import { hojeNoBrasil, porVir, type EventoDaAgenda } from '@/lib/events/agenda'
import { getEventos } from '@/lib/wordpress/events'

const NA_LISTA = 5
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
// Curta, sem "de": a data longa quebrava em duas linhas na coluna.
const dia = (data: string) => `${Number(data.slice(8))} ${MESES[Number(data.slice(5, 7)) - 1]} ${data.slice(0, 4)}`

/** Os do Brasil vêm sempre; o resto completa a lista pela data. A ordem continua sendo a do calendário. */
export function escolherShows(eventos: EventoDaAgenda[], quantos = NA_LISTA): EventoDaAgenda[] {
    const brasil = eventos.filter(e => e.brasil)
    const fora = eventos.filter(e => !e.brasil).slice(0, Math.max(0, quantos - brasil.length))
    return eventos.filter(e => brasil.includes(e) || fora.includes(e))
}

export function ListaDeShows({ eventos }: { eventos: EventoDaAgenda[] }) {
    if (eventos.length === 0) return null
    return (
        <section id="shows" className="page-wrap scroll-mt-28 py-8 max-md:py-5" data-bloco="grupo-shows">
            <h2 className="font-[family-name:var(--font-playfair)] text-[28px] font-semibold leading-[1.05] sm:text-[38px]">Próximos shows</h2>
            <ul className="mt-4 divide-y divide-border border-y border-border">
                {escolherShows(eventos).map(e => (
                    <li key={e.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3">
                        <span className="w-32 shrink-0 font-mono text-xs font-black uppercase">{dia(e.inicio)}</span>
                        <span className="font-semibold">{e.cidade}</span>
                        {e.brasil && <span className="rounded-full bg-foreground px-2 py-0.5 text-[11px] font-bold text-background">No Brasil</span>}
                        <span className="text-sm text-muted-foreground">{[e.local, e.fonte && `fonte: ${e.fonte}`].filter(Boolean).join(' · ')}</span>
                    </li>
                ))}
            </ul>
            <Link href="/calendario" className="mt-3 inline-block text-sm font-semibold underline">
                Ver a agenda completa{eventos.length > NA_LISTA ? ` (${eventos.length} datas deste grupo)` : ''}
            </Link>
        </section>
    )
}

/** Sem data por vir, a ficha do grupo não ganha seção nenhuma. */
export async function ProximosShows({ grupoId }: { grupoId: number }) {
    return <ListaDeShows eventos={porVir(await getEventos(), hojeNoBrasil()).filter(e => e.grupoId === grupoId)} />
}
