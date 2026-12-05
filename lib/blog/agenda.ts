/**
 * Agenda viva (2026-12-05): lê as datas de tabelas de matéria cuja primeira coluna é "Data" e diz o que já
 * passou, o que está acontecendo e o que vem. Só entra data escrita por inteiro; o resto da linha fica como está.
 * Dias são contados como calendário, em UTC, para não depender do fuso da máquina.
 */

export type Periodo = { inicio: number; fim: number }

const DIA = 86_400_000
const PARTE = /^(\d{1,2})(?:\/(\d{1,2}))?(?:\/(\d{4}))?$/

/** "Data" ou "Data (2027)": devolve o ano do cabeçalho, null sem ano, ou undefined se não for coluna de data. */
export function anoDoCabecalho(texto: string): number | null | undefined {
    const m = /^\s*datas?(?:\s*\((\d{4})\))?\s*$/i.exec(texto)
    return m ? (m[1] ? Number(m[1]) : null) : undefined
}

/**
 * "5/12/2026", "8, 9 e 10/1/2027", "31/03 e 01/04/2027", "5 a 7/2" (com ano do cabeçalho).
 * Mês e ano que faltam vêm da parte seguinte. Qualquer outra escrita devolve null.
 */
export function lerPeriodo(texto: string, anoPadrao: number | null = null): Periodo | null {
    const partes = texto.trim().split(/\s*(?:,|\be\b|\ba\b|–|-)\s*/).filter(Boolean).map(p => PARTE.exec(p))
    if (!partes.length || partes.some(p => !p)) return null
    let mes: number | null = null
    let ano = anoPadrao
    const datas: number[] = []
    for (let i = partes.length - 1; i >= 0; i--) {
        const [, d, m, a] = partes[i]!
        if (a) ano = Number(a)
        if (m) mes = Number(m)
        if (!mes || !ano) return null
        const dia = Number(d)
        let data = Date.UTC(ano, mes - 1, dia)
        const conferida = new Date(data)
        if (conferida.getUTCDate() !== dia || conferida.getUTCMonth() !== mes - 1) return null
        // "30/12 a 2/1/2027": a parte anterior é do ano anterior.
        if (datas.length && data > datas[0]) data = Date.UTC(ano - 1, mes - 1, dia)
        datas.unshift(data)
    }
    return { inicio: datas[0], fim: datas[datas.length - 1] }
}

export type Estado = 'passou' | 'agora' | 'futuro'
export type Situacao = { estado: Estado; selo: string; dias: number }

export function situacao({ inicio, fim }: Periodo, hoje: number): Situacao {
    if (fim < hoje) return { estado: 'passou', selo: 'já foi', dias: -1 }
    if (inicio <= hoje) return { estado: 'agora', selo: inicio === fim ? 'hoje' : 'acontecendo', dias: 0 }
    const dias = Math.round((inicio - hoje) / DIA)
    return { estado: 'futuro', selo: dias === 1 ? 'amanhã' : `em ${dias} dias`, dias }
}

/** Frase do alto da tabela, sobre o próximo item. */
export function chamada(s: Situacao): string {
    if (s.estado === 'agora') return s.selo === 'hoje' ? 'É hoje' : 'Acontecendo agora'
    return s.dias === 1 ? 'Próxima data é amanhã' : `Próxima data em ${s.dias} dias`
}

/** O dia de hoje no horário de Brasília, no mesmo formato das datas lidas. */
export function hojeEmBrasilia(agora = new Date()): number {
    const [ano, mes, dia] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(agora).split('-').map(Number)
    return Date.UTC(ano, mes - 1, dia)
}
