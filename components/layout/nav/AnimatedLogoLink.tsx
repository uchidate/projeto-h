'use client'

import { useEffect, useRef, useState } from 'react'
import Link from '@/components/i18n/LocalizedLink'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandDot } from '@/components/ui/BrandDot'
import { SITE_NAME } from '@/lib/constants/site'

export function AnimatedLogoLink({ subtitles, homeHref }: { subtitles: string[]; homeHref: string }) {
    const [si, setSi] = useState(0)
    const [text, setText] = useState(subtitles[0] ?? '')
    const [deleting, setDeleting] = useState(false)
    const pos = useRef((subtitles[0] ?? '').length)

    useEffect(() => {
        const target = subtitles[si] ?? subtitles[0] ?? ''
        let timeout: ReturnType<typeof setTimeout>
        if (!deleting) {
            if (pos.current < target.length) {
                timeout = setTimeout(() => { pos.current++; setText(target.slice(0, pos.current)) }, 40)
            } else {
                timeout = setTimeout(() => setDeleting(true), 8000)
            }
        } else {
            if (pos.current > 0) {
                timeout = setTimeout(() => { pos.current--; setText(target.slice(0, pos.current)) }, 22)
            } else {
                setDeleting(false)
                setSi(i => (i + 1) % Math.max(subtitles.length, 1))
            }
        }
        return () => clearTimeout(timeout)
    }, [text, deleting, si, subtitles])

    return (
        <Link href={homeHref} className="flex items-end gap-5">
            <div className="mb-1 shrink-0 text-foreground">
                <BrandMark size={56} />
            </div>
            <div>
                {/* leading-none + pb garante alinhamento sem style inline */}
                <span className="block text-[40px] font-black leading-[0.86] tracking-[-0.055em] text-foreground">
                    {SITE_NAME}<BrandDot />
                </span>
                <span className="mt-1.5 block text-[13px] font-semibold tracking-[-0.02em] text-muted min-w-[300px]">
                    {text}<span className="opacity-60 animate-pulse">|</span>
                </span>
            </div>
        </Link>
    )
}
