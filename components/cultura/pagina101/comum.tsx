import Link from '@/components/i18n/LocalizedLink'

export const MONO = 'font-mono text-[10px] font-bold uppercase tracking-[0.14em]'
export const COR_CULTURA = '#6d3fc0'
export const COR_COMIDA = '#b4531a'
export const COR_MERCH = '#7c3aed'
export const COR_FESTA = '#0e7490'

export type Guia = { label: string; href: string; emoji: string }

export function VerTodos({ href, children, cor }: { href: string; children: React.ReactNode; cor: string }) {
    return (
        <Link href={href} className={`inline-block border-b-2 pb-0.5 text-foreground ${MONO}`} style={{ borderColor: cor }}>{children}</Link>
    )
}
