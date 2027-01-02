'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { useTranslations } from 'next-intl'

export function ScrollToTop() {
    const ta = useTranslations('client.acessibilidade')
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        const onScroll = () => setVisible(window.scrollY > 600)
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    if (!visible) return null

    return (
        <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label={ta('voltarAoTopo')}
            className="fixed bottom-[calc(var(--ancora-h,0px)+24px)] right-6 z-50 flex h-10 w-10 items-center justify-center border border-border bg-background shadow-lg transition-all hover:border-accent hover:text-accent"
        >
            <ArrowUp size={16} />
        </button>
    )
}
