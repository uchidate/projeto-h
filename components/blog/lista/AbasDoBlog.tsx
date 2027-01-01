import Link from '@/components/i18n/LocalizedLink'
import type { T } from './comum'

interface Props {
    order: string | undefined
    tipo: 'guias' | undefined
    emPt: boolean
    t: T
}

export function AbasDoBlog({ order, tipo, emPt, t }: Props) {
    return (
        <div className="mb-4 flex gap-6 overflow-x-auto border-b border-border" role="group" aria-label={t('listTypeAria')}>
            {[
                { rotulo: t('tabNews'), href: '/blog', ativa: !order && !tipo },
                { rotulo: t('tabBuyingGuides'), href: '/blog?tipo=guias', ativa: tipo === 'guias' },
                // Ordem por leitura usa o campo `views`, que só o original em português acumula.
                ...(emPt ? [{ rotulo: t('tabMostRead'), href: '/blog?order=lidos', ativa: order === 'lidos' }] : []),
            ].map(a => (
                <Link key={a.href} href={a.href} aria-current={a.ativa ? 'page' : undefined} className={`flex h-11 shrink-0 items-center border-b-2 text-[14px] font-semibold transition-colors ${a.ativa ? 'border-accent text-accent' : 'border-transparent text-foreground-subtle hover:text-foreground'}`}>{a.rotulo}</Link>
            ))}
        </div>
    )
}
