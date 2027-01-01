import type { getTranslations } from 'next-intl/server'
import Link from '@/components/i18n/LocalizedLink'
import { COR_COMIDA, COR_MERCH, MONO } from './comum'

type T = Awaited<ReturnType<typeof getTranslations<'entity.cultura101'>>>

/** Atalhos para comidas e merch. */
export function OutrosTemas({ t, emPt }: { t: T; emPt: boolean }) {
    return (
        <>
            <Link href="/comidas" className="group flex items-center gap-4 border-2 px-5 py-4 transition-colors hover:bg-surface" style={{ borderColor: COR_COMIDA }}>
                <span className="shrink-0 text-[36px] leading-none" aria-hidden="true">🍜</span>
                <span className="min-w-0">
                    <span className={`block text-[10px] ${MONO}`} style={{ color: COR_COMIDA }}>{t('foodKicker')}</span>
                    <span className="block font-serif text-[20px] font-medium leading-tight text-foreground group-hover:text-accent">{t('foodTitle')}</span>
                    <span className={`mt-2 block text-foreground ${MONO}`}>{t('foodCta')}</span>
                </span>
            </Link>
            {/* Merch é vitrine da loja brasileira (somentePt no manifesto de rotas): fora do inglês. */}
            {emPt && (
            <Link href="/merch" className="group flex items-center gap-4 border-2 px-5 py-4 transition-colors hover:bg-surface" style={{ borderColor: COR_MERCH }}>
                <span className="shrink-0 text-[36px] leading-none" aria-hidden="true">🪄</span>
                <span className="min-w-0">
                    <span className={`block text-[10px] ${MONO}`} style={{ color: COR_MERCH }}>Merch</span>
                    <span className="block font-serif text-[20px] font-medium leading-tight text-foreground group-hover:text-accent">{t('merchTitle')}</span>
                    <span className={`mt-2 block text-foreground ${MONO}`}>{t('merchCta')}</span>
                </span>
            </Link>
            )}
        </>
    )
}
