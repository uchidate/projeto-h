/**
 * Faixa de data do cabeçalho: a hora em Seul (o site é sobre a cultura coreana) e a hora de quem visita,
 * no fuso do próprio navegador. Quem está em Seul vê só uma hora.
 */
const ROTULOS: Record<string, { seul: string; local: string }> = {
    pt: { seul: 'seul', local: 'seu horário' },
    en: { seul: 'seoul', local: 'your time' },
    es: { seul: 'seúl', local: 'tu hora' },
    ja: { seul: 'ソウル', local: 'あなたの時間' },
}

const FUSO_DE_SEUL = 'Asia/Seoul'

export function horaDaEdicao(now: Date, intlLocale: string, fusoLocal: string | undefined): string {
    const idioma = intlLocale.slice(0, 2)
    const rotulos = ROTULOS[idioma] ?? ROTULOS.en
    const data = new Intl.DateTimeFormat(intlLocale, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(now)
    const hora = (timeZone?: string) => now.toLocaleTimeString(intlLocale, { timeZone, hour: '2-digit', minute: '2-digit', hour12: false })
    const seul = `${rotulos.seul} ${hora(FUSO_DE_SEUL)}`
    if (fusoLocal === FUSO_DE_SEUL) return `${data} · ${seul}`
    return `${data} · ${seul} · ${rotulos.local} ${hora(fusoLocal)}`
}
