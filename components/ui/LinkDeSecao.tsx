import type { ReactNode } from 'react'
import Link from '@/components/i18n/LocalizedLink'

/**
 * Link de canto de seção ("Ver todos"). Um endereço só; o tom muda por opção:
 * - `mono`: rótulo pequeno em caixa-alta, cor de destaque (painel da conta, fim de guia);
 * - `texto`: texto corrido em destaque, ao lado do título serifado das listas;
 * - `discreto`: mono em cinza, no pé de um bloco de cartões.
 */
const TOM = {
    mono: 'font-mono text-[11px] text-accent hover:underline uppercase tracking-[0.06em]',
    texto: 'text-[13px] font-semibold text-accent sm:text-[14px]',
    discreto: 'font-mono text-[12px] font-semibold text-muted transition-colors hover:text-foreground',
} as const

export function LinkDeSecao({ href, children, tom = 'mono' }: { href: string; children: ReactNode; tom?: keyof typeof TOM }) {
    return <Link href={href} className={TOM[tom]}>{children}</Link>
}
