import type { ReactNode } from 'react'
import Image from 'next/image'
import { Film, User } from 'lucide-react'
import Link from '@/components/i18n/LocalizedLink'
import { FOOD_CATEGORY_LABELS, FOOD_CATEGORY_EMOJI } from '@/lib/wordpress/foods'
import { COMPANY_INDUSTRY_LABELS, COMPANY_INDUSTRY_EMOJI } from '@/lib/wordpress/companies'
import type { WPPost } from '@/lib/wordpress/types'

type Entidades = NonNullable<WPPost['related_entities']>

interface CartaoProps {
    href: string
    nome: string
    foto: string | null | undefined
    /** Classes da imagem: o enquadramento muda por tipo (rosto, pôster, logo). */
    enquadramento: string
    /** Mostrado sem foto. */
    reserva: ReactNode
    /** Fichas de comida e empresa centralizam o emoji da reserva; artista e produção, não. */
    centralizar?: boolean
    legenda: ReactNode
}

function Cartao({ href, nome, foto, enquadramento, reserva, centralizar = false, legenda }: CartaoProps) {
    return (
        <Link href={href}
            className="group flex items-center gap-3 rounded-md border border-border bg-surface p-3 transition-colors hover:border-accent/40">
            <span className={`relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-surface-hover${centralizar ? ' flex items-center justify-center' : ''}`}>
                {foto ? <Image src={foto} alt={nome} fill sizes="40px" className={enquadramento} /> : reserva}
            </span>
            <span className="min-w-0">
                <span className="block truncate text-sm font-black text-foreground transition-colors group-hover:text-accent">{nome}</span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted">{legenda}</span>
            </span>
        </Link>
    )
}

/** Fim do artigo: links para as fichas (artista, produção, comida, empresa) que o texto cita. Sem entidade, não desenha nada. */
export function ExploreTambem({ entities }: { entities: Entidades | null | undefined }) {
    const artistas = (entities?.artists ?? []).filter((a, i, arr) => arr.findIndex(x => x.id === a.id) === i)
    const producoes = entities?.productions ?? []
    const comidas = entities?.foods ?? []
    const empresas = entities?.companies ?? []
    if (!artistas.length && !producoes.length && !comidas.length && !empresas.length) return null
    return (
        <div className="mt-8 border-t border-border pt-8">
            <p className="mb-4 text-xs font-black uppercase tracking-widest text-muted">Explore também</p>
            <div className="grid gap-3 sm:grid-cols-2">
                {artistas.map(artist => (
                    <Cartao key={artist.id} href={`/artists/${artist.slug}`} nome={artist.name} foto={artist.image}
                        enquadramento="object-cover object-top" reserva={<User className="h-5 w-5 text-muted m-auto mt-2.5" />} legenda="Artista" />
                ))}
                {producoes.map(prod => (
                    <Cartao key={prod.id} href={`/productions/${prod.slug}`} nome={prod.title} foto={prod.image}
                        enquadramento="object-cover" reserva={<Film className="h-5 w-5 text-muted m-auto mt-2.5" />} legenda="Produção" />
                ))}
                {comidas.map(food => (
                    <Cartao key={food.id} href={`/comidas/${food.slug}`} nome={food.title} foto={food.image} centralizar
                        enquadramento="object-cover"
                        reserva={<span className="text-[18px]">{food.category ? (FOOD_CATEGORY_EMOJI[food.category] ?? '🍽️') : '🍽️'}</span>}
                        legenda={<>{food.category ? (FOOD_CATEGORY_LABELS[food.category] ?? 'Culinária') : 'Culinária'}{food.spicy_level ? ` · ${'🌶'.repeat(Math.min(food.spicy_level, 3))}` : ''}</>} />
                ))}
                {empresas.map(company => (
                    <Cartao key={company.id} href={`/empresas/${company.slug}`} nome={company.title} foto={company.image} centralizar
                        enquadramento="object-contain p-1"
                        reserva={<span className="text-[18px]">{company.industry ? (COMPANY_INDUSTRY_EMOJI[company.industry] ?? '🏢') : '🏢'}</span>}
                        legenda={<>{company.is_chaebol ? 'Chaebol · ' : ''}{company.industry ? (COMPANY_INDUSTRY_LABELS[company.industry] ?? 'Empresa') : 'Empresa'}</>} />
                ))}
            </div>
        </div>
    )
}
