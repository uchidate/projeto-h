import { Clock, Calendar, Eye } from 'lucide-react'
import { BrandDot } from '@/components/ui/BrandDot'
import { CompartilharBotao } from '@/components/ui/CompartilharBotao'
import { EntityActionBar } from '@/components/ui/EntityActionBar'
import { ContentStateButton } from '@/components/features/ContentStateButton'
import { intlLocale } from '@/lib/i18n/format'
import { formatDateTime, type getWPTerms } from '@/lib/utils'
import { dataComFuso } from '@/lib/blog/tempoRelativo'
import { catStyleTema as catStyle } from '@/lib/blog/catStyle'
import type { WPPost } from '@/lib/wordpress/types'
import { SeloColuna } from './comum'

type Categoria = ReturnType<typeof getWPTerms>[number]
type Estilo = ReturnType<typeof catStyle>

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
    postUrl: string
}

/** Cabeçalho do computador: categoria, título, resumo e a linha de autoria com salvar e compartilhar. */
export function CabecalhoDesktopDoPost({ post, cat, cs, title, summary, coluna, assinatura, wasUpdated, mins, postUrl }: Props) {
    return (
        <header className="hidden px-8 pt-10 lg:block">
            {cat && (
                <span className="mb-3 inline-block font-mono text-[10px] font-black uppercase tracking-[0.16em]"
                    style={{ color: cs.color }}>
                    {cat.name}
                </span>
            )}
            <h1 className="mb-5 min-w-0 max-w-[1120px] wrap-anywhere text-[clamp(3.25rem,4.2vw,4rem)] font-black leading-[0.98] tracking-[-0.055em] text-foreground">
                {title}<BrandDot />
            </h1>
            {summary && (
                <p className="mb-7 max-w-[900px] text-[17px] leading-[1.6] text-muted xl:text-[19px]">
                    {summary.slice(0, 240)}
                </p>
            )}

            {/* Byline — logo abaixo do subtítulo, antes da imagem */}
            <div className="hidden lg:flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 mb-6">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-muted">
                    {coluna && <SeloColuna />}
                    <span className="flex items-center gap-2 font-semibold text-foreground">
                        <span className="font-mono text-[10px] font-black text-accent">{assinatura.charAt(0)}</span>
                        {assinatura}
                    </span>
                    <time dateTime={dataComFuso(post.date)} className="flex items-center gap-1.5">
                        <Calendar size={12} /> {formatDateTime(post.date)}
                    </time>
                    {wasUpdated && (
                        <time dateTime={dataComFuso(post.modified)} className="flex items-center gap-1.5">
                            Atualizado em {formatDateTime(post.modified)}
                        </time>
                    )}
                    <span className="flex items-center gap-1.5">
                        <Clock size={12} /> {mins} min
                    </span>
                    {(post.acf?.views ?? 0) >= 100 && (
                        <span className="flex items-center gap-1.5">
                            <Eye size={12} /> {post.acf!.views!.toLocaleString(intlLocale())} visualizações
                        </span>
                    )}
                </div>
                <EntityActionBar>
                    <ContentStateButton objectId={post.id} objectType="post" state="saved" label="Salvar leitura" activeLabel="Salvo" />
                    <CompartilharBotao url={postUrl} title={title} size="sm" />
                </EntityActionBar>
            </div>
        </header>
    )
}
