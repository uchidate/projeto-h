import type { ReactNode } from 'react'
import type { WPAgency, WPArtist, WPGroup, WPPost, WPProduction } from '@/lib/wordpress/types'
import type { ArtistProfileModel } from '@/lib/profiles/artistProfile'
import { type AlbumDaDiscografia } from '@/components/blocks/Discografia'
import type { ItemDoIndice } from '@/lib/movimento/paginas'

export interface FichaProps {
    /** Página em movimento deste artista, para o cartão no topo. */
    especial?: ItemDoIndice | null
    temas?: ItemDoIndice[]
    artist: WPArtist
    name: string
    image: { src: string; alt?: string; credit?: string } | null
    roleLabels: string[]
    groups: WPGroup[]
    agency?: WPAgency
    productions: WPProduction[]
    relatedPosts: WPPost[]
    relatedArtists: WPArtist[]
    discography: AlbumDaDiscografia[]
    /** Lançamentos do grupo atual, só para a linha do tempo única. */
    discografiaDoGrupo?: AlbumDaDiscografia[]
    model: ArtistProfileModel
    magra: boolean
    /** Faixa de loja no meio da ficha (após as obras). */
    lojaMeio?: ReactNode
    /** Produtos em destaque na coluna lateral da visão geral (desktop), abaixo da ficha rápida. */
    lojaLateral?: ReactNode
    /** Produto que ocupa a célula vazia da grade de prêmios (desktop). */
    lojaPremios?: ReactNode
    /** Blocos originais já renderizados, por id: entram como estão onde a ficha C não tem versão própria. */
    nodes: Record<string, ReactNode>
    /** Mini-quiz da entidade, logo depois da visão geral. */
    quiz?: ReactNode
    /** Blocos sem lugar na ficha C; ficam recolhidos, mas no HTML. */
    resto: ReactNode[]
    titulos: { dossier: string; story: string; awards: string }
}
