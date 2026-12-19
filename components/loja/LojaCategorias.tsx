import Image from 'next/image'
import { FaixaComSetas } from '@/components/ui/FaixaComSetas'

export interface CategoriaDaLoja {
    chave: string
    rotulo: string
    total: number
    imagem: string | null
    href: string
    ativa: boolean
}

/** "Compre por categoria": miniaturas quadradas com a foto de um produto de cada categoria. */
export function LojaCategorias({ categorias, todosHref, todasAtiva }: { categorias: CategoriaDaLoja[]; todosHref: string; todasAtiva: boolean }) {
    const bloco = 'group flex w-[84px] shrink-0 snap-start flex-col gap-1.5 sm:w-[112px]'
    const quadro = (ativa: boolean, fundo = 'bg-white') => `relative block aspect-square overflow-hidden rounded-md border ${fundo} transition-colors ${ativa ? 'border-foreground ring-1 ring-foreground' : 'border-border group-hover:border-foreground/50'}`
    return (
        <nav aria-label="Categorias da loja">
            <FaixaComSetas className="gap-3 pb-1 sm:gap-4" rotuloAnterior="Categorias anteriores" rotuloProximo="Mais categorias">
                <a href={todosHref} aria-current={todasAtiva ? 'true' : undefined} className={bloco}>
                    <span className={`${quadro(todasAtiva, 'bg-foreground')} flex items-center justify-center`}>
                        <span className="font-[family-name:var(--font-playfair)] text-[22px] font-semibold text-background">Tudo</span>
                    </span>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-foreground">Ver tudo</span>
                </a>
                {categorias.map(c => (
                    <a key={c.chave} href={c.href} aria-current={c.ativa ? 'true' : undefined} className={bloco}>
                        <span className={quadro(c.ativa)}>
                            {c.imagem && <Image src={c.imagem} alt="" fill sizes="112px" className="object-contain p-2" />}
                        </span>
                        <span className={`truncate font-mono text-[10px] font-bold uppercase tracking-[0.1em] ${c.ativa ? 'text-accent-a11y' : 'text-foreground group-hover:text-accent-a11y'}`}>{c.rotulo}</span>
                        <span className="-mt-1 font-mono text-[10px] text-muted">{c.total}</span>
                    </a>
                ))}
            </FaixaComSetas>
        </nav>
    )
}
