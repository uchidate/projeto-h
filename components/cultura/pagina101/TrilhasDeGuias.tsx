import type { getTranslations } from 'next-intl/server'
import Link from '@/components/i18n/LocalizedLink'
import { MONO, type Guia } from './comum'

type T = Awaited<ReturnType<typeof getTranslations<'entity.cultura101'>>>

interface Props {
    t: T
    trilhas: { id: string; cor: string; guias: Guia[] }[]
}

/** As trilhas de leitura: cinco guias à vista e o resto numa sanfona. */
export function TrilhasDeGuias({ t, trilhas }: Props) {
    return (
        <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {trilhas.map(tr => {
                const visiveis = tr.guias.slice(0, 5)
                const demais = tr.guias.slice(5)
                const item = (g: Guia) => (
                    <li key={g.href} className="border-t border-border first:border-t-0">
                        <Link href={g.href} className="group flex items-center gap-2.5 py-2.5">
                            <span className="w-6 shrink-0 text-center text-[18px] leading-none" aria-hidden="true">{g.emoji}</span>
                            <span className="text-[14px] font-semibold leading-snug text-foreground group-hover:text-accent">{g.label}</span>
                        </Link>
                    </li>
                )
                return (
                    <div key={tr.id} className="border-t-4 pt-3" style={{ borderColor: tr.cor }}>
                        <h3 className="mb-1 flex items-baseline justify-between gap-2 font-serif text-[20px] font-medium leading-tight text-foreground">
                            {t(`trails.${tr.id as 'language'}`)}
                            <span className={`text-[10px] text-muted ${MONO}`}>{tr.guias.length}</span>
                        </h3>
                        <ul>{visiveis.map(item)}</ul>
                        {demais.length > 0 && (
                            <details className="group/mais">
                                <summary className={`cursor-pointer border-t border-border py-2.5 text-[10px] text-muted hover:text-foreground ${MONO}`}>
                                    <span className="group-open/mais:hidden">{t('more', { count: demais.length })}</span>
                                    <span className="hidden group-open/mais:inline">{t('less')}</span>
                                </summary>
                                <ul>{demais.map(item)}</ul>
                            </details>
                        )}
                    </div>
                )
            })}
        </div>
    )
}
