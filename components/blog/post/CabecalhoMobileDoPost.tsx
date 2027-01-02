import { HtmlDoWordPress } from '@/components/ui/HtmlDoWordPress'
import Image from 'next/image'
import { Clock, Calendar } from 'lucide-react'
import { BrandDot } from '@/components/ui/BrandDot'
import { formatDateTime, type getWPImage, type getWPTerms } from '@/lib/utils'
import { dataComFuso } from '@/lib/blog/tempoRelativo'
import { catStyleTema as catStyle } from '@/lib/blog/catStyle'
import { toRgba } from '@/lib/agencies/presentation'
import type { WPPost } from '@/lib/wordpress/types'
import { SeloColuna } from './comum'

type Categoria = ReturnType<typeof getWPTerms>[number]
type Estilo = ReturnType<typeof catStyle>
type Imagem = ReturnType<typeof getWPImage>

interface Props {
    post: WPPost
    cat: Categoria | undefined
    cs: Estilo
    title: string
    summary: string
    coluna: boolean
    assinatura: string
    wasUpdated: boolean
    mins: number
    image: Imagem
    primaryGroupColor: string | null
    creditoCapaHtml?: string
}

/** Topo no celular: texto acima, foto larga abaixo e o crédito da capa. */
export function CabecalhoMobileDoPost({ post, cat, cs, title, summary, coluna, assinatura, wasUpdated, mins, image, primaryGroupColor, creditoCapaHtml }: Props) {
    return (
        <>
            <div className="lg:hidden bg-background px-4 pt-4 pb-3 border-b border-border">
                {cat && (
                    <span className="mb-2 inline-block font-mono text-[10px] font-black uppercase tracking-[0.14em]"
                        style={{ color: cs.color }}>
                        {cat.name}
                    </span>
                )}
                {/* Título mobile: mesmo texto do <h1> desktop, em outro bloco do DOM
                    (o CSS mostra um por breakpoint). Como <h1>, o par virava "múltiplos
                    H1" para crawler — que não aplica breakpoint e enxerga os dois; o
                    Bing acusou 45 páginas assim. Aqui vai role/aria-level: leitor de
                    tela em mobile continua anunciando um cabeçalho nível 1, e o
                    documento tem uma única tag <h1>, a do cabeçalho desktop. */}
                <p role="heading" aria-level={1}
                    className="min-w-0 wrap-anywhere font-black text-[clamp(1.75rem,8vw,2.2rem)] leading-[1.06] tracking-[-0.035em] text-foreground mb-3">
                    {title}<BrandDot />
                </p>
                {summary && (
                    <p className="text-[14px] leading-relaxed text-muted mb-3">{summary}</p>
                )}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted border-t border-border pt-2">
                    {coluna && <SeloColuna />}
                    <span className="font-semibold text-foreground">{assinatura}</span>
                    <time dateTime={dataComFuso(post.date)} className="flex items-center gap-1">
                        <Calendar size={10} /> {formatDateTime(post.date)}
                    </time>
                    {wasUpdated && (
                        <time dateTime={dataComFuso(post.modified)} className="flex items-center gap-1">
                            Atualizado em {formatDateTime(post.modified)}
                        </time>
                    )}
                    <span className="flex items-center gap-1"><Clock size={10} /> {mins} min</span>
                </div>
            </div>
            {image && (
                <div
                    className="oc-hero-media lg:hidden relative w-full aspect-4/3 overflow-hidden bg-surface"
                    style={primaryGroupColor ? { boxShadow: `0 24px 48px -24px ${toRgba(primaryGroupColor, 0.5)}` } : undefined}
                >
                    <Image src={image.src} alt={title} fill priority
                        sizes="100vw" className="object-cover" />
                </div>
            )}
            {image && creditoCapaHtml && (
                <HtmlDoWordPress tag="p" className="lg:hidden px-4 pt-1.5 text-[11px] leading-snug text-muted [&_a]:underline" html={creditoCapaHtml} />
            )}
        </>
    )
}
