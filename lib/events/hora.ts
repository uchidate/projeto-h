/**
 * Hora do evento no fuso do leitor. O lançamento sai às 18h de Seul; o fã quer saber que horas é isso para ele.
 * Sem `ev_hora`/`ev_fuso` no evento, nada disto roda e a agenda continua só com a data.
 */
const HORA = /^([01]\d|2[0-3]):([0-5]\d)$/
const DATA = /^(\d{4})-(\d{2})-(\d{2})$/

export const horaValida = (v: unknown): v is string => typeof v === 'string' && HORA.test(v)

export function fusoValido(fuso: unknown): fuso is string {
    if (typeof fuso !== 'string' || !fuso) return false
    try {
        new Intl.DateTimeFormat('en-US', { timeZone: fuso })
        return true
    } catch {
        return false
    }
}

/** Diferença, em ms, entre a hora de parede do fuso e UTC naquele instante. */
function deslocamento(instante: number, fuso: string): number {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
        timeZone: fuso, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(new Date(instante)).map(x => [x.type, x.value]))
    const parede = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second))
    return parede - Math.floor(instante / 1000) * 1000
}

/** O instante (UTC) em que o relógio do fuso marca `hora` no dia `data`. Duas passadas cobrem a troca de horário de verão. */
export function instanteDoEvento(data: string, hora: string, fuso: string): number | null {
    const d = DATA.exec(data), h = HORA.exec(hora)
    if (!d || !h || !fusoValido(fuso)) return null
    const palpite = Date.UTC(Number(d[1]), Number(d[2]) - 1, Number(d[3]), Number(h[1]), Number(h[2]))
    const primeiro = palpite - deslocamento(palpite, fuso)
    return palpite - deslocamento(primeiro, fuso)
}

export type HoraParaOLeitor = {
    /** Hora no local do evento, como foi gravada. */
    local: string
    /** Hora no fuso do leitor, já formatada no idioma dele. */
    leitor: string
    /** O dia do leitor em relação ao dia do evento: -1 (dia anterior), 0 ou 1. */
    dia: -1 | 0 | 1
    /** Quando os dois fusos dão o mesmo relógio, mostrar as duas horas seria repetir. */
    igual: boolean
}

export function horaParaOLeitor(data: string, hora: string, fuso: string, fusoDoLeitor: string, locale: string): HoraParaOLeitor | null {
    const quando = instanteDoEvento(data, hora, fuso)
    if (quando === null || !fusoValido(fusoDoLeitor)) return null
    const formato = (tz: string, opcoes: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: tz, ...opcoes })
    const relogio = formato(fusoDoLeitor, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(quando))
    const diaDoLeitor = new Intl.DateTimeFormat('en-CA', { timeZone: fusoDoLeitor }).format(new Date(quando))
    const diferenca = Math.round((Date.parse(diaDoLeitor) - Date.parse(data)) / 86_400_000)
    return { local: hora, leitor: relogio, dia: diferenca < 0 ? -1 : diferenca > 0 ? 1 : 0, igual: relogio === hora && diferenca === 0 }
}
