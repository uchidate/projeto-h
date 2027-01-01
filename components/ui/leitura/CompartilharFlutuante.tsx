import { Check, Share2 } from 'lucide-react'
import type { TBarra, TCliente } from './tipos'

/** Altura reservada no fluxo enquanto a barra fixa ainda não mediu a si mesma (evita salto de layout). */
const ALTURA_INICIAL = 'calc(var(--reading-bar-h, 96px) - var(--reading-bar-abas-h, 44px))'

interface Props {
    shared: boolean
    onShare: () => void
    t: TBarra
    tc: TCliente
}

/**
 * O espaçador também carrega o compartilhar: fica no canto da foto da ficha (que começa por trás das abas),
 * logo abaixo da linha de abas, sem exigir mudança em cada hero.
 */
export function CompartilharFlutuante({ shared, onShare, t, tc }: Props) {
    return (
        <div className="relative" style={{ height: ALTURA_INICIAL }}>
            <button
                type="button"
                onClick={onShare}
                aria-label={shared ? t('shared') : t('share')}
                style={{ top: 'calc(100% + var(--reading-bar-abas-h, 44px) + 10px)' }}
                className="absolute right-3 z-40 flex h-9 items-center justify-center gap-1.5 rounded-full bg-white/80 pl-3 pr-3.5 text-[12px] font-semibold text-neutral-900 shadow-md ring-1 ring-black/10 backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent dark:bg-black/55 dark:text-white dark:ring-white/20 dark:hover:bg-black/70"
            >
                {shared ? <Check size={15} aria-hidden /> : <Share2 size={15} aria-hidden />}
                <span>{shared ? tc('share.copied') : tc('share.label')}</span>
            </button>
        </div>
    )
}
