import { LinkExterno } from '@/components/ui/LinkExterno'
import { ExternalLink } from 'lucide-react'

export interface NumeroDaGrade {
    label: string
    value: string
    context?: string
    as_of?: string
    source_url?: string
}

interface Props {
    /** id do <section> (âncora da navegação da página) */
    id: string
    /** id do título, para o aria-labelledby */
    idTitulo: string
    eyebrow: string
    titulo: string
    /** nota opcional à direita do cabeçalho */
    nota?: string
    numeros: NumeroDaGrade[]
    /** "ref. {data}" já no idioma da página */
    rotuloData: (data: string) => string
    rotuloFonte: string
}

/**
 * Números-chave em grade emoldurada, um cartão por número, cada um ligado à fonte.
 * É o jeito de ler da agência; o `MetricasChave` (número em destaque + carrossel) é o do grupo.
 * Os textos chegam por props para servir a qualquer entidade. A cor de realce vem da variável CSS `--ac`
 * da página que usa o bloco.
 */
export function GradeDeNumeros({ id, idTitulo, eyebrow, titulo, nota, numeros, rotuloData, rotuloFonte }: Props) {
    return (
        <section id={id} aria-labelledby={idTitulo} className="scroll-mt-(--scroll-anchor-offset,106px) overflow-hidden border border-border bg-surface">
            <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border px-5 py-4 sm:px-6">
                <div>
                    <p className="font-mono text-[10px] font-black uppercase tracking-[0.15em] text-(--ac)">{eyebrow}</p>
                    <h2 id={idTitulo} className="mt-1 text-sm font-bold text-foreground/75">{titulo}</h2>
                </div>
                {nota && <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{nota}</p>}
            </div>
            <dl className="grid sm:grid-cols-2 lg:grid-cols-3">
                {numeros.map((metric, index) => (
                    <div key={`${metric.label}-${index}`} className="group/metric relative border-b border-border p-5 transition-colors last:border-b-0 hover:bg-(--ac-08) sm:border-r sm:nth-[2n]:border-r-0 lg:nth-[2n]:border-r lg:nth-[3n]:border-r-0 sm:nth-last-[-n+2]:border-b-0 lg:nth-last-[-n+3]:border-b-0 sm:p-6">
                        <dt className="block font-mono text-[10px] font-black uppercase leading-4 tracking-[0.12em] text-muted">{metric.label}</dt>
                        <dd className="mt-3">
                            <strong className="block text-3xl font-black leading-none tracking-[-0.04em] transition-colors group-hover/metric:text-(--ac) sm:text-4xl">{metric.value}</strong>
                            {metric.context && <span className="mt-3 block max-w-[36ch] text-[12px] leading-5 text-foreground/60">{metric.context}</span>}
                            <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] font-black uppercase tracking-[0.11em]">
                                {metric.as_of && <span className="text-muted">{rotuloData(metric.as_of)}</span>}
                                {metric.source_url && (
                                    <LinkExterno href={metric.source_url} className="inline-flex items-center gap-1 py-1.5 text-muted underline decoration-border underline-offset-4 hover:text-(--ac)">
                                        {rotuloFonte} <ExternalLink size={9} />
                                    </LinkExterno>
                                )}
                            </span>
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    )
}
