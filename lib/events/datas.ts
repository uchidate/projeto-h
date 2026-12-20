/** Datas da agenda no idioma do leitor. Entrada AAAA-MM-DD; sempre em UTC, para o dia não andar com o fuso. */
const emUtc = (d: string) => new Date(Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10))))
const formatar = (d: string, intl: string, opcoes: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(intl, { timeZone: 'UTC', ...opcoes }).format(emUtc(d))

/** "05 jan": dia com dois dígitos e mês abreviado em minúsculas, sem ponto. */
export const dataCurta = (d: string, intl: string) =>
    intl.startsWith('ja')
        ? formatar(d, intl, { month: 'long', day: 'numeric' })
        : `${d.slice(8)} ${formatar(d, intl, { month: 'short' }).replace('.', '').toLowerCase()}`

/** Mês abreviado de uma data curta: a parte que vem depois do dia ("jan"). */
export const mesCurto = (d: string, intl: string) => (intl.startsWith('ja') ? formatar(d, intl, { month: 'short' }) : formatar(d, intl, { month: 'short' }).replace('.', '').toLowerCase())

/** "5 de janeiro de 2027" / "January 5, 2027". */
export const dataLonga = (d: string, intl: string) => formatar(d, intl, { day: 'numeric', month: 'long', year: 'numeric' })

/** Título do calendário mensal: "Janeiro 2027" com a inicial maiúscula (japonês: "2027年1月"). */
export function mesEAno(ano: number, mes: number, intl: string): string {
    const data = `${ano}-${String(mes).padStart(2, '0')}-01`
    if (intl.startsWith('ja')) return formatar(data, intl, { month: 'long', year: 'numeric' })
    const nome = formatar(data, intl, { month: 'long' })
    return `${nome.charAt(0).toLocaleUpperCase(intl)}${nome.slice(1)} ${ano}`
}

/** Iniciais dos dias da semana, de domingo a sábado. */
export function diasDaSemana(intl: string): string[] {
    // 2023-01-01 foi um domingo.
    return Array.from({ length: 7 }, (_, i) => formatar(`2023-01-${String(1 + i).padStart(2, '0')}`, intl, { weekday: 'narrow' }))
}
