import type { ReactNode } from 'react'
import { type AlbumDaDiscografia } from '@/components/blocks/Discografia'
import type { GroupProfileModel } from '@/lib/profiles/groupProfile'
import type { WPArtist, WPGroup, WPPost } from '@/lib/wordpress/types'

export interface FichaProps {
    group: WPGroup
    model: GroupProfileModel
    activeMembers: WPArtist[]
    formerMembers: WPArtist[]
    formerSemFicha: { slug: string; name: string }[]
    memberPositions: Record<string, string[]>
    relatedGroups: WPGroup[]
    relatedPosts: WPPost[]
    discography: AlbumDaDiscografia[]
    soloReleases: Record<string, AlbumDaDiscografia[]>
    agencyName: string | null
    generation: string | null
    magra: boolean
    /** Blocos originais já renderizados, por id. */
    nodes: Record<string, ReactNode>
    /** Próximos shows do grupo, antes dos integrantes. */
    agenda?: ReactNode
    /** Mini-quiz da entidade, antes da música. */
    quiz?: ReactNode
    /** Produtos na coluna lateral da seção "Quem é" (desktop). */
    lojaLateral?: ReactNode
    /** Blocos sem lugar na ficha nova; ficam recolhidos, mas no HTML. */
    resto: ReactNode[]
}
