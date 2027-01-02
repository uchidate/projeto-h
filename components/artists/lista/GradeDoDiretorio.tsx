import type { WPArtist } from '@/lib/wordpress/types'
import type { StoreProduct } from '@/lib/wordpress/store'
import { ADSENSE } from '@/lib/config/ads'
import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import { LojaEmLinha } from '@/components/loja/LojaEmLinha'
import { ArtistCard } from '@/components/artists/ArtistCard'
import { grupoDe } from '@/lib/artists/cartao'
import type { T } from './comum'

interface Props {
    grade: WPArtist[]
    deslocamentoInicial: number
    gradeInteira: boolean
    emPt: boolean
    shopProducts: StoreProduct[]
    grupos: Record<number, string>
    t: T
}

/**
 * Fatias de 12: fecham as fileiras de 2, 3, 4 e 6 colunas, então o anúncio entre elas
 * nunca deixa célula vazia. Um invólucro só, para a posição do card não reiniciar em cada fatia.
 */
export function GradeDoDiretorio({ grade, deslocamentoInicial, gradeInteira, emPt, shopProducts, grupos, t }: Props) {
    return (
                        <div data-bloco="listagem-artistas" className="contents">
                            {(() => {
                                const FATIA = 12
                                const fatias: WPArtist[][] = []
                                for (let i = 0; i < grade.length; i += FATIA) fatias.push(grade.slice(i, i + FATIA))
                                let deslocamento = deslocamentoInicial
                                let anuncios = 0
                                return fatias.map((fatia, b) => {
                                    const base = deslocamento
                                    deslocamento += fatia.length
                                    const comAnuncio = b > 0 && anuncios < 3 && !!ADSENSE.slots.inline
                                    if (comAnuncio) anuncios++
                                    const recolhida = b >= 2 && !gradeInteira
                                    return (
                                        <div key={`fatia-${b}`} className={recolhida ? 'max-sm:hidden' : undefined}>
                                            {b === 1 && emPt && shopProducts.length > 0 && (
                                                <LojaEmLinha bloco="listagem-artistas-loja" products={shopProducts} title={t('shopTitle')} contexto="listagem:artistas:grade" className="my-7 sm:my-9" />
                                            )}
                                            {comAnuncio && (
                                                <div className="my-7 max-sm:hidden sm:my-9">
                                                    <AdSlotInline slot={ADSENSE.slots.inline} layout="feed" analyticsPlacement="artists_grid" mediaQuery="(min-width: 640px)" />
                                                </div>
                                            )}
                                            <div className={`grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-6 md:grid-cols-4 lg:grid-cols-6 ${b > 0 ? (comAnuncio ? 'max-sm:mt-5' : 'mt-5 sm:mt-6') : ''}`}>
                                                {fatia.map((a, i) => (
                                                    <ArtistCard key={a.id} artist={a} priority={base + i < 8} variant="diretorio" grupoNome={grupoDe(a, grupos)}
                                                        sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 16vw" />
                                                ))}
                                            </div>
                                        </div>
                                    )
                                })
                            })()}
                        </div>
    )
}
