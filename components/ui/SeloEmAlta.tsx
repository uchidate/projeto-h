import { useLocale } from 'next-intl'

const ROTULO = { pt: 'em alta', en: 'trending', es: 'en tendencia', ja: '話題' } as const

/** Selo "em alta" dos cartões (artista, grupo): um texto por idioma, num lugar só.
 *  A posição e o espaçamento vêm de quem usa (`className`), porque cada cartão o encaixa de um jeito. */
export function SeloEmAlta({ className = '' }: { className?: string }) {
    const locale = useLocale()
    return (
        <span className={`bg-accent-a11y font-mono text-[10px] font-bold uppercase tracking-wider text-white ${className}`}>
            {ROTULO[locale as keyof typeof ROTULO] ?? ROTULO.pt}
        </span>
    )
}
