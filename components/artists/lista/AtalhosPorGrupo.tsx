import Link from '@/components/i18n/LocalizedLink'
import type { T } from './comum'

interface Props {
    gruposEmAlta: { slug: string; nome: string }[]
    grupoAtivo: { slug: string; nome: string } | undefined
    pathname: string
    t: T
}

export function AtalhosPorGrupo({ gruposEmAlta, grupoAtivo, pathname, t }: Props) {
    return (
                <nav className="page-wrap pb-1 pt-1.5" aria-label={t('byGroupAria')} data-bloco="lista-por-grupo">
                    <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
                        <span className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{t('byGroup')}</span>
                        {/* Filtra a própria lista (?group=slug); tocar de novo no grupo ativo volta à lista inteira. */}
                        {[...(grupoAtivo && !gruposEmAlta.some(g => g.slug === grupoAtivo.slug) ? [grupoAtivo] : []), ...gruposEmAlta].map(g => {
                            const ativo = grupoAtivo?.slug === g.slug
                            return (
                                <Link key={g.slug} href={ativo ? pathname : `${pathname}?group=${g.slug}`} aria-current={ativo ? 'true' : undefined} scroll={false}
                                    className={`touch-target flex h-8 shrink-0 items-center rounded-full border px-3 text-[12px] font-bold transition-colors ${ativo ? 'border-accent bg-accent text-[#0d0b0f]' : 'border-border text-foreground hover:border-accent/60'}`}>{g.nome}</Link>
                            )
                        })}
                    </div>
                </nav>
    )
}
