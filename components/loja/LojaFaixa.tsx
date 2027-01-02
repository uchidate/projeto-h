import Link from '@/components/i18n/LocalizedLink'
import type { StoreProduct } from '@/lib/wordpress/store'
import type { ProductLink } from '@/lib/wordpress/productLinks'
import { StoreCard } from '@/components/loja/StoreCard'
import { VitrineVista } from '@/components/ui/VitrineVista'
import { FaixaComSetas } from '@/components/ui/FaixaComSetas'

/** Cada faixa leva um quadradinho na sua cor ao lado do título: identifica o bloco sem pintar a página. */
export const TEMAS_DA_LOJA = {
    rosa: '#c61153',
    laranja: '#c2410c',
    verde: '#15803d',
    azul: '#1d4ed8',
    vermelho: '#b8122f',
    noite: '#131921',
    roxo: '#6d28d9',
} as const
export type TemaDaLoja = keyof typeof TEMAS_DA_LOJA

/** Etiqueta cheia na cor do bloco: é o que o olho acha primeiro e diz do que se trata a faixa. */
const SELOS: Record<TemaDaLoja, string> = { rosa: 'Destaque', laranja: 'Top vendas', verde: 'Oferta', azul: 'Hora certa', roxo: 'Para você', vermelho: 'Oferta', noite: 'Hora certa' }

interface Props {
    titulo: string
    /** Uma linha que diz o critério (ex.: "Os mais comprados da loja"), sem prometer o que não se mede. */
    subtitulo: string
    produtos: StoreProduct[]
    contexto: string
    productLinks: Map<number, ProductLink>
    tema?: TemaDaLoja
    /** Número da posição no canto de cada cartão (faixa de mais vendidos). */
    marca?: 'posicao'
    /** Faixa de oferta: fundo cheio na cor do bloco, título branco, cartões brancos por cima. */
    forte?: boolean
    /** Link do "ver todos" (já com os filtros aplicados). */
    href?: string
    verTudo?: string
}

function Marca({ tipo, posicao }: { tipo?: 'posicao'; posicao: number }) {
    if (tipo !== 'posicao') return null
    return <span className="absolute right-0 top-0 z-10 flex h-6 min-w-6 items-center justify-center rounded-bl-md rounded-tr-md bg-foreground px-1.5 font-mono text-[11px] font-bold leading-none text-background" aria-label={`${posicao}º mais vendido`}>{posicao}</span>
}

/** Faixa de produtos da /loja, no estilo editorial do portal: filete fino no topo, título em serifa e "ver todos" em mono. */
export function LojaFaixa({ titulo, subtitulo, produtos, contexto, productLinks, tema = 'rosa', marca, forte, href, verTudo }: Props) {
    if (produtos.length === 0) return null
    return (
        <section data-bloco={contexto} aria-label={titulo} className={forte ? 'rounded-md p-4 sm:p-5' : ''} style={forte ? { backgroundColor: TEMAS_DA_LOJA[tema] } : undefined}>
            <div className={`mb-4 flex items-end justify-between gap-4 ${forte ? '' : 'border-t-2 pt-3'}`} style={forte ? undefined : { borderColor: TEMAS_DA_LOJA[tema] }}>
                <div className="min-w-0">
                    {forte
                        ? <span className="mb-1.5 inline-block rounded-sm bg-white px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: TEMAS_DA_LOJA[tema] }}>{SELOS[tema]}</span>
                        : <span className="mb-1.5 inline-block rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white" style={{ backgroundColor: TEMAS_DA_LOJA[tema] }}>{SELOS[tema]}</span>}
                    <h2 className={`font-[family-name:var(--font-playfair)] text-[24px] font-semibold leading-tight ${forte ? 'text-white' : ''}`}>{titulo}</h2>
                    <p className={`mt-0.5 text-[12.5px] ${forte ? 'text-white/85' : 'text-muted'}`}>{subtitulo}</p>
                </div>
                {href && verTudo && (
                    <Link href={href} className={`shrink-0 whitespace-nowrap font-mono text-[11px] font-bold uppercase tracking-[0.12em] hover:underline ${forte ? 'text-white' : 'text-accent-a11y'}`}>
                        {verTudo} →
                    </Link>
                )}
            </div>
            <VitrineVista contexto={contexto} produtoIds={produtos.slice(0, 5).map(p => p.id)} className="">
                <FaixaComSetas className="gap-3 pb-2 lg:gap-4">
                    {produtos.map((p, i) => (
                        <div key={p.id} className="relative w-44 shrink-0 snap-start sm:w-56 [&>:last-child]:h-full">
                            <Marca tipo={marca} posicao={i + 1} />
                            <StoreCard product={p} vitrine contexto={contexto} posicao={i + 1} link={productLinks.get(p.id)} />
                        </div>
                    ))}
                </FaixaComSetas>
            </VitrineVista>
        </section>
    )
}
