'use client'

import type { ComponentProps } from 'react'
import { ReadingBar, type ItemVizinho } from '@/components/ui/ReadingBar'
import { useVizinhanca } from './useVizinhanca'

/** A barra "onde estou" da ficha de artista, com o anterior e o próximo da lista de onde a pessoa veio (se veio de uma). */
export function ReadingBarDoArtista({ slug, ...barra }: { slug: string } & Omit<ComponentProps<typeof ReadingBar>, 'lista'>) {
    const v = useVizinhanca(slug)
    const item = (i: { slug: string; nome: string; foto: string | null } | null | undefined): ItemVizinho | null => i ? { href: `/artists/${i.slug}`, nome: i.nome, foto: i.foto } : null
    const lista = v ? { rotulo: v.rotulo, posicao: v.posicao, total: v.total, anterior: item(v.anterior), proximo: item(v.proximo) } : null
    return <ReadingBar {...barra} lista={lista} />
}
