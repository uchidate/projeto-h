import type { Metadata } from 'next'
import { comPt } from '@/lib/i18n/alternates'
import { Fragment } from 'react'
import { FAIXAS, TRILHA } from '@/lib/movimento/trilha'
import { Anuncio } from './Anuncio'
import { LojaDoEspecial } from './LojaDoEspecial'
import { Trilha } from './Trilha'

export function metadataDaTrilha(): Metadata {
    const url = `/pt/especiais/${TRILHA.slug}`
    return {
        title: TRILHA.nome,
        description: TRILHA.resumo,
        alternates: comPt({ canonical: url }),
        openGraph: { type: 'article', title: TRILHA.nome, description: TRILHA.resumo, url, images: [TRILHA.capa] },
        twitter: { card: 'summary_large_image', title: TRILHA.nome, description: TRILHA.resumo, images: [TRILHA.capa] },
    }
}

/** Depois de cada música: a loja ligada à série e um anúncio, longe dos players. */
export function PaginaTrilha() {
    return (
        <Trilha rodapes={FAIXAS.map(f => (
            <Fragment key={f.id}>
                <LojaDoEspecial dorama={f.dorama} contexto={`especial:${TRILHA.slug}:${f.id}`} />
                <Anuncio posicao={`movimento_trilha_${f.id}`} />
            </Fragment>
        ))} />
    )
}
