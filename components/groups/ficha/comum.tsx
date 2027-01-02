import { ADSENSE } from '@/lib/config/ads'
import { AdSlotInline } from '@/components/anuncios/AdSlotInline'

export const KICKER = 'font-mono text-[11px] font-black uppercase tracking-[0.14em]'
export const SERIF = 'font-[family-name:var(--font-playfair)]'
export const H2 = `${SERIF} text-[28px] font-semibold leading-[1.05] sm:text-[38px]`
export const COL = 'page-wrap'

export function Anuncio({ placement, layout = 'content' }: { placement: string; layout?: 'content' | 'leaderboard' }) {
    const slot = layout === 'leaderboard' ? ADSENSE.slots.leaderboard : ADSENSE.slots.inline
    if (!slot) return null
    return <div className={`${COL} py-4`}><AdSlotInline slot={slot} layout={layout} analyticsPlacement={placement} /></div>
}
