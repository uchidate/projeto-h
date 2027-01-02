import type { ReactNode } from 'react'
import Link from '@/components/i18n/LocalizedLink'

const TAMANHO = {
    compacto: 'px-4 py-2',
    normal: 'px-5 py-2',
    amplo: 'px-5 py-2.5',
} as const

/** Link em pílula das páginas do movimento ("Tudo sobre…", "Ver a página →"). `escuro` serve para fundo escuro. */
export function PilulaLink({ href, children, tamanho = 'normal', escuro = false }: { href: string; children: ReactNode; tamanho?: keyof typeof TAMANHO; escuro?: boolean }) {
    return (
        <Link href={href} className={`inline-block rounded-full border ${escuro ? 'border-white/30' : 'border-border'} ${TAMANHO[tamanho]} text-[14px] font-bold hover:border-accent hover:text-accent`}>
            {children}
        </Link>
    )
}
