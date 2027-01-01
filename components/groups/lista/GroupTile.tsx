import type { CSSProperties, ReactNode } from 'react'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { Users } from 'lucide-react'
import type { WPGroup } from '@/lib/wordpress/types'
import { getWPImage, getYear, stripHtml } from '@/lib/utils'
import { fandomValido, metaTipoAno } from '@/lib/groups/cartao'
import { nameToGradient } from '@/lib/ui/gradienteDoNome'
import { estaEmAlta } from '@/lib/constants/em-alta'
import { SeloEmAlta } from '@/components/ui/SeloEmAlta'
import { getGeneration, type Generation } from '@/lib/constants/generations'
import { SERIF } from './comum'
import { CartaoEmLinha, type TemaEmLinha } from './CartaoEmLinha'

/** Textos do cartão. `geracao` e `integrantes` são opcionais: quem os passa ganha
 *  o chip de geração e a contagem escrita de integrantes (usados na /trending, que precisa dessas pistas). */
export interface TextosDoCartao {
    fandom: string
    ended: string
    geracao?: (g: Generation) => { curta: string; longa: string }
    integrantes?: (n: number) => string
    hangul?: boolean
    /** Quem passa `status` ganha o selo Ativo/Inativo no lugar de "encerrado" (ex.: página da agência). */
    status?: { ativo: string; inativo: string }
    /** Quem passa `desde` troca a linha "tipo · ano" por "desde {ano}". */
    desde?: (ano: number) => string
    /** Quem passa `periodo` troca a linha de meta por "estreia – fim" (`fim` nulo = ainda em atividade). */
    periodo?: (inicio: number, fim: number | null) => string
}

/** Card de diretório: foto quadrada, nome e uma linha de meta (tipo · ano). */
export function GroupTile({ group, priority, integrantes, tipos, textos, emAltaVisivel = false, cor, cinza = false, nota, emLinha }: { group: WPGroup; priority?: boolean; integrantes?: { nome: string; foto: string }[]; tipos: Record<string, string>; textos: TextosDoCartao; emAltaVisivel?: boolean; cor?: string | null; cinza?: boolean; nota?: ReactNode; emLinha?: TemaEmLinha }) {
    if (emLinha) return <CartaoEmLinha group={group} tema={emLinha} />
    const image = getWPImage(group._embedded, group.featured_image_url)
    const name = stripHtml(group.title.rendered)
    const acf = group.acf ?? {}
    const ano = getYear(acf.debut_date)
    const meta = textos.periodo ? (ano ? textos.periodo(ano, getYear(acf.disbandment_date) || null) : '')
        : textos.desde ? (ano ? textos.desde(ano) : '') : metaTipoAno(acf, tipos)
    const membros = acf.members?.length ?? 0
    const fandom = fandomValido(acf.fandom_name)
    // Selo de quem está nas notícias: só nas páginas que pedem (`emAltaVisivel`, ex.: /trending).
    const geracao = textos.geracao ? getGeneration(getYear(acf.debut_date)) : null
    const emAlta = emAltaVisivel && acf.active !== false && estaEmAlta(acf.noticias_14d)
    return (
        <Link href={`/groups/${group.slug}`} className={`group block ${cor ? 'border-t-2 border-[var(--gc)]' : ''}`} style={cor ? ({ '--gc': cor } as CSSProperties) : undefined}>
            <span className="relative block aspect-square overflow-hidden bg-surface">
                {image
                    ? <Image src={image.src} alt={image.alt || name} fill priority={priority} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw" className={`object-cover object-top transition duration-500 group-hover:scale-[1.04] motion-reduce:transition-none ${cinza ? 'grayscale group-hover:grayscale-0' : ''}`} />
                    : <span className="flex h-full w-full items-center justify-center" style={{ background: nameToGradient(name) }}><Users size={30} className="text-white/20" /></span>}
                {/* Gancho sobre a foto: nome do fandom (o que o público do grupo se chama) e quantos integrantes. */}
                {membros > 0 && (
                    <span className="absolute left-2 top-2 flex items-center gap-1 bg-accent px-2 py-1 font-mono text-[10px] font-black uppercase tracking-[0.08em] text-[#0d0b0f] shadow-md">
                        <Users size={11} aria-hidden /> {membros}
                    </span>
                )}
                {fandom && textos.fandom && (
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 via-55% to-transparent px-3 pb-3 pt-9 text-white">
                        <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white/85 [text-shadow:0_1px_3px_rgba(0,0,0,.9)]">
                            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />{textos.fandom}
                        </span>
                        <span className={`mt-1 line-clamp-1 block ${SERIF} text-[18px] font-bold italic leading-[1.08] [text-shadow:0_0_8px_rgba(0,0,0,.6)]`}>{fandom}</span>
                    </span>
                )}
                {/* Só onde há mouse: mostra quem está no grupo. Enfeite (aria-hidden); o clique vai para a ficha do grupo. */}
                {integrantes && (
                    <span aria-hidden className="pointer-events-none absolute inset-0 hidden grid-cols-2 grid-rows-2 gap-0.5 bg-background opacity-0 transition-opacity duration-200 group-hover:opacity-100 motion-reduce:transition-none [@media(hover:hover)]:grid">
                        {integrantes.slice(0, 4).map(m => (
                            <span key={m.nome} className="relative overflow-hidden">
                                <Image src={m.foto} alt="" fill sizes="10vw" className="object-cover object-top" />
                                <span className="absolute inset-x-0 bottom-0 truncate bg-linear-to-t from-black/85 to-transparent px-1.5 pb-1 pt-4 text-[11px] font-bold text-white">{m.nome}</span>
                            </span>
                        ))}
                    </span>
                )}
                {emAlta && <SeloEmAlta className="absolute right-1.5 top-1.5 px-1.5 py-0.5" />}
                {textos.status && <span className={`absolute right-2 top-2 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white ${acf.active === false ? 'bg-muted/60' : cor ? 'bg-[var(--gc)]' : 'bg-accent-a11y'}`}>{acf.active === false ? textos.status.inativo : textos.status.ativo}</span>}
                {!textos.status && acf.active === false && <span className="absolute right-1.5 top-1.5 bg-black/70 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/80">{textos.ended}</span>}
            </span>
            <span className="mt-2 flex items-baseline justify-between gap-2"><span className="truncate text-[14px] font-bold leading-tight group-hover:text-accent sm:text-[15px]">{name}</span>{textos.hangul && acf.name_hangul && <span className="shrink-0 font-mono text-[10px] text-muted">{acf.name_hangul}</span>}</span>
            {meta && <span className="mt-0.5 block truncate text-[12px] text-muted">{meta}</span>}
            {nota && <span className="mt-2 block max-w-[34ch] text-[13px] leading-6 text-foreground-subtle">{nota}</span>}
            {((geracao && textos.geracao) || (membros > 0 && textos.integrantes)) && (
                <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {geracao && textos.geracao && (
                        <span title={textos.geracao(geracao).longa} className={`border px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.04em] ${geracao.className}`}>{textos.geracao(geracao).curta}</span>
                    )}
                    {membros > 0 && textos.integrantes && (
                        <span className="border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-muted">{textos.integrantes(membros)}</span>
                    )}
                </span>
            )}
        </Link>
    )
}
