import { type ReactNode } from 'react'
import { type ItemBusca } from '@/components/cultura/HubBusca'
import type { ArchiveHub } from '@/lib/guias'
import type { WPProduction, WPPost } from '@/lib/wordpress/types'
import type { WPArtist, WPGroup } from '@/lib/wordpress/types'

export interface ActiveFilters {
    genre?: string
    platform?: string
    network?: string
    type?: string
    year?: string
}

export interface HubProps {
    hub: ArchiveHub
    relatedHubs: ArchiveHub[]
    /** Todos os guias para a busca do topo (montado no servidor). */
    itensBusca?: ItemBusca[]
    productions?: WPProduction[]
    destaques?: WPProduction[]
    artists?: WPArtist[]
    groups?: WPGroup[]
    total: number
    blogPosts?: WPPost[]
    /** Faixa de loja entre os resultados e os artigos (feita no servidor). */
    lojaMeio?: ReactNode
    /** Bloco específico do tipo de guia, antes da lista (ex.: grupos de uma agência). */
    abertura?: ReactNode
    /** Guia de um artista sem outros nomes para listar: só a abertura. */
    semLista?: boolean
    /** Guia de um artista ou grupo: a ficha vem antes do texto de apoio e a contagem do topo some. */
    introDepois?: boolean
    /** Título da lista quando ela não é "Explorar" (ex.: "Do mesmo grupo"). */
    listaTitulo?: { eyebrow: string; title: string }
    /** Onde o guia mora em /guias (ex.: "Artistas · Por agência"); situa quem chega por busca. */
    rotulo?: string
    /** Banner do quiz da categoria do guia (feito no servidor). */
    quiz?: ReactNode
    siteUrl?: string
    genreMap?: Record<number, { name: string; slug: string }>
    page?: number
    totalPages?: number
    activeFilters?: ActiveFilters
}
