import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'

interface Props {
    analyticsPlacement: string
}

/** A coluna lateral existe a partir de xl (1280px); abaixo disso o bloco tem largura 0. */
const SO_NA_COLUNA_LATERAL = '(min-width: 1280px)'

/**
 * Contrato único para anúncios nas colunas laterais de perfis.
 *
 * O retângulo 300x250 é pedido quando a coluna chega a 600px da tela (pedido preguiçoso), não ao
 * montar. Medido no Umami em 2026-10-20..12-18: a lateral ficava no fim de uma página longa e
 * ~75% dos pedidos nunca tinham desfecho (`group_lateral_fixa`: 77 pedidos, 18 desfechos;
 * `production_profile_sidebar`: 436 pedidos, ~100 desfechos), leilão gasto num slot que quase
 * ninguém alcança. Era eager por causa do Safari/WebKit; a margem de 600px do observador cobre
 * o atraso de 0,5 a 2s do leilão. Teste de 2026-12-18: comparar anúncios preenchidos por mil
 * páginas das fichas antes e depois; se cair, voltar a `eager`.
 * AdSlotInline remove todo o wrapper quando o leilão não preenche, portanto a coluna não conserva
 * um buraco vazio.
 */
export function ProfileSidebarAd({ analyticsPlacement }: Props) {
    if (!ADSENSE.slots.inline) return null

    return (
        <div data-profile-sidebar-ad>
            <AdSlotInline
                slot={ADSENSE.slots.inline}
                layout="sidebar"
                eager={false}
                analyticsPlacement={analyticsPlacement}
                mediaQuery={SO_NA_COLUNA_LATERAL}
            />
        </div>
    )
}
