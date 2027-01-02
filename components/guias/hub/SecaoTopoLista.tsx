import type { Hub } from './modelo'
import { textoDoGuia } from './comum'
import Link from '@/components/i18n/LocalizedLink'
import { HubBusca } from '@/components/cultura/HubBusca'
import { BrandDot } from '@/components/ui/BrandDot'

/** Seção do guia: TopoLista. */
export function SecaoTopoLista({ f }: { f: Hub }) {
    const { hub, introDepois, itensBusca, kindLabel, relatedHubs, rotulo, textoNoTopo, total } = f
    return (
        <>
        <section className="page-wrap pb-2 pt-6 sm:pt-7" data-bloco="lista-topo">
            <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:gap-7">
                <div className="lg:max-w-[420px]">
                    {rotulo && <p className="mb-1.5 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-accent">{rotulo}</p>}
                    <h1 className="font-[family-name:var(--font-playfair)] text-[28px] font-bold leading-[1.05] sm:text-[34px]">
                        {hub.shortTitle}<BrandDot />
                        <span className="sr-only"> — {hub.title}</span>
                    </h1>
                </div>
                {itensBusca.length > 0 && <HubBusca itens={itensBusca} placeholder="Buscar outro guia" />}
                <nav aria-label="Outros guias" className="-mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:ml-auto lg:overflow-visible lg:px-0">
                    <Link href="/guias" className="touch-target flex h-10 shrink-0 items-center border border-border-strong px-4 text-[14px] font-semibold text-foreground transition-colors hover:border-accent/60">← Guias</Link>
                    {relatedHubs.slice(0, 3).map(r => (
                        <Link key={r.slug} href={`/guias/${r.slug}`} className="touch-target flex h-10 shrink-0 items-center border border-border-strong px-4 text-[14px] font-semibold text-foreground transition-colors hover:border-accent/60">{r.shortTitle}</Link>
                    ))}
                </nav>
            </div>
            {textoNoTopo ? (
                <p className="mt-4 max-w-3xl text-[15px] leading-7 text-muted">
                    <span className="mr-2 font-mono text-[11px] font-black uppercase tracking-widest text-foreground">{total} {kindLabel}</span>
                    {textoDoGuia(hub.intro).join(' ')}
                </p>
            ) : (
                <p className="mt-3 text-[13px] text-muted">{!introDepois && `${total} ${kindLabel} · `}{hub.description}</p>
            )}
        </section>
        </>
    )
}
