/** Faixa do topo: a data na ponta esquerda e, na direita, a hora em Seul (o site é sobre a cultura coreana). */
const ROTULO_DE_SEUL: Record<string, string> = { pt: 'seul', en: 'seoul', es: 'seúl', ja: 'ソウル' }

export function dataDaEdicao(now: Date, intlLocale: string): string {
    return new Intl.DateTimeFormat(intlLocale, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(now)
}

export function horaDeSeul(now: Date, intlLocale: string): string {
    const hora = now.toLocaleTimeString(intlLocale, { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false })
    return `${ROTULO_DE_SEUL[intlLocale.slice(0, 2)] ?? ROTULO_DE_SEUL.en} ${hora}`
}
