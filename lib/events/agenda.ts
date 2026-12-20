/** Regras puras da agenda do fã (2026-12-05): o que ainda vem, de quem, quanto falta e o arquivo de calendário. */

export type TipoDoEvento = 'show' | 'estreia' | 'premiacao' | 'lancamento' | 'fanmeeting' | 'programa' | 'outro'
export const TIPOS_DO_EVENTO: TipoDoEvento[] = ['show', 'estreia', 'premiacao', 'lancamento', 'fanmeeting', 'programa', 'outro']

export type EventoDaAgenda = {
    id: number
    grupoId: number
    inicio: string
    fim: string
    cidade: string
    local: string
    brasil: boolean
    fonte: string
    materia?: string
    /** Sem tipo vale `show`: é o que a base tinha antes dos lançamentos e comebacks. */
    tipo?: TipoDoEvento
    /** Nome do evento sem o grupo ("Novo álbum X"). Para o que não tem cidade, é o que aparece no lugar dela. */
    titulo?: string
    /** Link oficial de ingressos (só http/https). */
    ingressos?: string
    /** Estado da venda: abre em breve, aberta ou esgotada. Vazio = sem informação. */
    venda?: 'breve' | 'aberta' | 'esgotada'
    /** Hora de início no relógio do local (HH:MM) e o fuso desse local (IANA). Sem os dois, só a data aparece. */
    hora?: string
    fuso?: string
    /** Estreia: série ou filme. */
    formato?: 'serie' | 'filme'
    /** Estreia: quem do grupo está no elenco, separados por vírgula. */
    elenco?: string
}

export type GrupoDaAgenda = { id: number; slug: string; nome: string; foto: string }

const CIDADES_DO_BRASIL = ['são paulo', 'rio de janeiro', 'belo horizonte', 'curitiba', 'porto alegre', 'brasília', 'recife', 'salvador', 'fortaleza']

/** Show e fan meeting têm cidade e ingresso; o resto (lançamento, estreia...) é uma data com nome. */
export const eDeShow = (e: Pick<EventoDaAgenda, 'tipo'>) => !e.tipo || e.tipo === 'show' || e.tipo === 'fanmeeting'

export const eNoBrasil = (cidade: string, pais: string) =>
    /^bra[sz]il$/i.test(pais.trim()) || CIDADES_DO_BRASIL.includes(cidade.split(',')[0].trim().toLowerCase())

/** O dia de hoje no Brasil, que é onde o leitor conta quanto falta. */
export const hojeNoBrasil = (agora = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(agora)

export const faltam = (data: string, hoje: string) => Math.round((Date.parse(data) - Date.parse(hoje)) / 86_400_000)

export const porVir = (eventos: EventoDaAgenda[], hoje: string) =>
    eventos.filter(e => e.fim >= hoje).sort((a, b) => a.inicio.localeCompare(b.inicio) || a.cidade.localeCompare(b.cidade))

/** Quanto falta, sem texto: quem desenha escolhe a frase no idioma do leitor. */
export type Quando = { tipo: 'hoje' } | { tipo: 'andamento' } | { tipo: 'amanha' } | { tipo: 'dias'; n: number }

export function quandoDe(e: EventoDaAgenda, hoje: string): Quando {
    const n = faltam(e.inicio, hoje)
    if (n < 0) return { tipo: 'andamento' }
    if (n === 0) return { tipo: 'hoje' }
    return n === 1 ? { tipo: 'amanha' } : { tipo: 'dias', n }
}

export function quando(e: EventoDaAgenda, hoje: string): string {
    const q = quandoDe(e, hoje)
    if (q.tipo === 'hoje') return 'é hoje'
    if (q.tipo === 'andamento') return 'acontecendo'
    return q.tipo === 'amanha' ? 'amanhã' : `em ${q.n} dias`
}

const semDia = (data: string) => data.replace(/-/g, '')
const diaSeguinte = (data: string) => semDia(new Date(Date.parse(data) + 86_400_000).toISOString().slice(0, 10))
const escapar = (t: string) => t.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, ' ')

/** Arquivo .ics de dia inteiro; o fim do iCalendar é exclusivo. */
export function arquivoDeCalendario(e: EventoDaAgenda, grupo: string, em = 'em'): string {
    return [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HallyuHub//Agenda//PT', 'BEGIN:VEVENT',
        `UID:evento-${e.id}@hallyuhub.com.br`, `DTSTAMP:${semDia(e.inicio)}T000000Z`,
        `DTSTART;VALUE=DATE:${semDia(e.inicio)}`, `DTEND;VALUE=DATE:${diaSeguinte(e.fim)}`,
        `SUMMARY:${escapar(eDeShow(e) || !e.titulo ? `${grupo} ${em} ${e.cidade}` : `${grupo}: ${e.titulo}`)}`, `LOCATION:${escapar([e.local, e.cidade].filter(Boolean).join(', '))}`,
        'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n')
}

/**
 * Datas que cabem num artigo: as que a base liga a ele (`materia`) vêm primeiro e sozinhas; sem nenhuma, vale o
 * artigo de um grupo só, que ganha as próximas datas daquele grupo. Artigo de vários grupos sem data ligada não ganha nada.
 */
export function eventosDoArtigo(eventos: EventoDaAgenda[], slug: string, grupoIds: number[], hoje: string, limite = 3): EventoDaAgenda[] {
    const vindouros = porVir(eventos, hoje)
    const ligados = vindouros.filter(e => e.materia === slug)
    if (ligados.length) return ligados.slice(0, 5)
    const unicos = [...new Set(grupoIds)]
    return unicos.length === 1 ? vindouros.filter(e => e.grupoId === unicos[0]).slice(0, limite) : []
}
