import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'

/** Anúncio entre os blocos, nunca por cima do vídeo. */
export function Anuncio({ posicao }: { posicao: string }) {
    const slot = ADSENSE.slots.inline
    return (
        <div className="page-wrap py-6">
            {/* Fora da produção o Google não entrega anúncio: a caixa mostra onde ele entra. */}
            {process.env.NODE_ENV !== 'production'
                ? <div className="flex h-[250px] items-center justify-center rounded-lg border-2 border-dashed border-border font-mono text-[12px] uppercase tracking-[0.2em] text-muted">Anúncio</div>
                : slot && <AdSlotInline slot={slot} layout="content" analyticsPlacement={posicao} />}
        </div>
    )
}
