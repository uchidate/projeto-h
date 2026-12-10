/* eslint-disable @next/next/no-img-element -- quadro já otimizado, o mesmo que o especial usa */
import Link from '@/components/i18n/LocalizedLink'
import type { ItemDoIndice } from '@/lib/movimento/paginas'

/** Na ficha: "Fulano está no especial X". */
export function ChamadasDeEspecial({ itens, quem }: { itens?: ItemDoIndice[]; quem: string }) {
    if (!itens?.length) return null
    return (
        <>
            {itens.map(item => (
                <Link key={item.slug} href={`/especiais/${item.slug}`} data-bloco="chamada-especial" prefetch={false}
                    className="touch-target group mt-4 flex max-w-[460px] items-center gap-3.5 overflow-hidden rounded-xl border border-border-strong bg-background/60 pr-4 backdrop-blur-sm transition-colors hover:border-accent">
                    <img src={item.capa} alt="" width={96} height={80} loading="lazy" decoding="async"
                        className="h-[80px] w-[96px] shrink-0 object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none" />
                    <span className="min-w-0 flex-1 py-2">
                        <span className="block font-mono text-[10px] font-black uppercase tracking-[0.14em] text-accent">Especial</span>
                        <span className="mt-0.5 block text-[14px] font-extrabold leading-snug text-foreground">{quem} está em “{item.nome}”</span>
                    </span>
                    <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-[13px] font-black text-[#0d0b0f]">▶</span>
                </Link>
            ))}
        </>
    )
}
