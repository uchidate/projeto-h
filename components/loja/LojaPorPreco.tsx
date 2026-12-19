import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'

export interface QuadroDePreco {
    chave: string
    cor: string
    rotulo: string
    total: number
    href: string
    imagens: string[]
}

/** "Compre pelo seu bolso": quatro quadros, um por faixa de preço, cada um com uma colagem de 4 produtos da faixa. */
export function LojaPorPreco({ quadros }: { quadros: QuadroDePreco[] }) {
    const validos = quadros.filter(q => q.imagens.length >= 4)
    if (validos.length < 2) return null
    return (
        <section data-bloco="loja-por-preco" aria-label="Compre pelo seu bolso">
            <div className="mb-4 border-t-2 border-foreground pt-3">
                <h2 className="font-[family-name:var(--font-playfair)] text-[24px] font-semibold leading-tight">Compre pelo seu bolso</h2>
                <p className="mt-0.5 text-[12.5px] text-muted">Escolha quanto quer gastar e veja só o que cabe</p>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                {validos.map(q => (
                    <Link key={q.chave} href={q.href} className="group block overflow-hidden rounded-md border border-border bg-background transition-colors hover:border-foreground">
                        <span className="block px-3 py-2 text-[17px] font-black leading-tight text-white" style={{ backgroundColor: q.cor }}>{q.rotulo}</span>
                        <span className="block p-3 pt-0">
                        <span className="mt-3 grid grid-cols-2 gap-1.5">
                            {q.imagens.slice(0, 4).map((src, i) => (
                                <span key={i} className="relative block aspect-square overflow-hidden rounded-sm border border-border/60 bg-white">
                                    <Image src={src} alt="" fill sizes="110px" className="object-contain p-1" />
                                </span>
                            ))}
                        </span>
                        <span className="mt-2 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.1em]">
                            <span className="text-muted">{q.total} produtos</span>
                            <span className="text-accent-a11y group-hover:underline">Ver →</span>
                        </span>
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    )
}
