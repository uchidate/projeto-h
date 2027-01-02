import { Film, Mic2, Users, BookOpen, TrendingUp, Building2, UtensilsCrossed, ShoppingBag } from 'lucide-react'
import type { SearchResult } from '@/lib/search/types'
import { trechosDestacados } from '@/lib/search/destaque'

// Atalhos de navegação rápida — guiam o usuário sem precisar digitar
export const SHORTCUTS = [
    { label: 'Novidades', href: '/blog?category=noticias-k-pop', icon: <TrendingUp size={16} /> },
    { label: 'Doramas', href: '/productions?type=drama', icon: <Film size={16} /> },
    { label: 'Artistas', href: '/artists', icon: <Mic2 size={16} /> },
    { label: 'Grupos', href: '/groups', icon: <Users size={16} /> },
    { label: 'Notícias', href: '/blog', icon: <BookOpen size={16} /> },
]

export const TYPE_LABEL: Record<SearchResult['type'], { label: string; plural: string; icon: React.ReactNode }> = {
    post:       { label: 'Matéria', plural: 'Matérias',    icon: <BookOpen size={14} /> },
    production: { label: 'Produção', plural: 'Produções',  icon: <Film size={14} /> },
    artist:     { label: 'Artista', plural: 'Artistas',   icon: <Mic2 size={14} /> },
    group:      { label: 'Grupo', plural: 'Grupos',     icon: <Users size={14} /> },
    company:    { label: 'Empresa', plural: 'Empresas',   icon: <Building2 size={14} /> },
    food:       { label: 'Comida', plural: 'Comidas',    icon: <UtensilsCrossed size={14} /> },
    store_product: { label: 'Produto', plural: 'Na loja', icon: <ShoppingBag size={14} /> },
}

export function groupByType(results: SearchResult[]): { type: SearchResult['type']; items: SearchResult[] }[] {
    // Secoes na ordem de relevancia: `results` ja vem ranqueado, entao a secao do
    // melhor resultado vem primeiro ("bts" mostra o grupo antes das producoes).
    const map = new Map<SearchResult['type'], SearchResult[]>()
    for (const r of results) {
        if (!map.has(r.type)) map.set(r.type, [])
        map.get(r.type)!.push(r)
    }
    return [...map.entries()].map(([type, items]) => ({ type, items }))
}

export function Destacado({ texto, consulta }: { texto: string; consulta: string }) {
    return (
        <>
            {trechosDestacados(texto, consulta).map((t, i) => t.marcado
                ? <mark key={i} className="bg-accent/20 text-accent font-black not-italic">{t.texto}</mark>
                : <span key={i}>{t.texto}</span>)}
        </>
    )
}
