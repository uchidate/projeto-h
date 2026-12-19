import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { FaixaComSetas } from '@/components/ui/FaixaComSetas'

export interface GrupoDaLoja {
    id: number
    slug: string
    nome: string
    imagem: string | null
    produtos: number
}

/** "Compre pelo seu grupo": círculos pequenos com a foto do grupo. */
export function LojaGrupos({ grupos }: { grupos: GrupoDaLoja[] }) {
    if (grupos.length < 3) return null
    return (
        <section data-bloco="loja-por-grupo" aria-label="Compre pelo seu grupo">
            <div className="mb-4 border-t-2 border-foreground pt-3">
                <h2 className="font-[family-name:var(--font-playfair)] text-[24px] font-semibold leading-tight">Compre pelo seu grupo</h2>
                <p className="mt-0.5 text-[12.5px] text-muted">Álbuns, lightsticks, photocards e roupas de cada grupo</p>
            </div>
            <FaixaComSetas className="gap-4 pb-2" rotuloAnterior="Grupos anteriores" rotuloProximo="Mais grupos">
                {grupos.map(g => (
                    <Link key={g.id} href={`/loja/grupo/${g.slug}`} className="group flex w-[76px] shrink-0 snap-start flex-col items-center gap-1.5 text-center sm:w-[88px]">
                        <span className="relative block h-[68px] w-[68px] overflow-hidden rounded-full border border-border bg-surface ring-2 ring-transparent transition group-hover:ring-accent-a11y sm:h-[80px] sm:w-[80px]">
                            {g.imagem
                                ? <Image src={g.imagem} alt="" fill sizes="80px" className="object-cover object-top" />
                                : <span className="flex h-full w-full items-center justify-center font-[family-name:var(--font-playfair)] text-[24px] font-semibold text-muted">{g.nome.slice(0, 1)}</span>}
                        </span>
                        <span className="w-full truncate text-[12px] font-bold leading-tight text-foreground group-hover:text-accent-a11y">{g.nome}</span>
                        <span className="-mt-1 font-mono text-[10px] text-muted">{g.produtos} produtos</span>
                    </Link>
                ))}
            </FaixaComSetas>
        </section>
    )
}
