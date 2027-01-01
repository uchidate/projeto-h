import type { RefObject } from 'react'
import type { Anchor } from './tipos'

interface Props {
    navRef: RefObject<HTMLDivElement | null>
    pageAnchors: Anchor[]
    activeAnchor: string
    fixa: boolean
    vidro: boolean
}

/** Desktop · linha 2: âncoras das seções. */
export function AbasDaBarra({ navRef, pageAnchors, activeAnchor, fixa, vidro }: Props) {
    return (
        <div
            ref={navRef}
            className={`items-center gap-1 overflow-x-auto border-t border-border/40 px-[max(1rem,calc((100vw-1200px)/2))] scrollbar-none ${fixa ? 'flex py-0.5' : 'hidden py-1 lg:flex'} ${vidro ? 'bg-white/75 backdrop-blur-md backdrop-saturate-150 dark:bg-background/70' : ''}`}
        >
            {pageAnchors.map(anchor => {
                const isActive = activeAnchor === anchor.href
                return (
                    <a
                        key={anchor.href}
                        href={anchor.href}
                        data-anchor={anchor.href}
                        className={`
                            touch-target flex shrink-0 items-center rounded-full px-3.5 py-1.5 font-mono text-[10px] font-black uppercase tracking-[0.12em]
                            border transition-colors duration-150 whitespace-nowrap
                            ${isActive
                                ? 'border-accent/35 bg-white text-accent shadow-[0_1px_0_rgba(0,0,0,0.04)] dark:bg-surface'
                                : `border-transparent hover:border-border/70 hover:bg-white hover:text-foreground dark:hover:bg-surface ${vidro ? 'text-foreground/70' : 'text-muted'}`}
                        `}
                    >
                        {anchor.label}
                    </a>
                )
            })}
        </div>
    )
}
