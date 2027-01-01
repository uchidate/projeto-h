import Link from '@/components/i18n/LocalizedLink'
import { useTranslations } from 'next-intl'
import { Compass, Film } from 'lucide-react'

type T = ReturnType<typeof useTranslations<'client.conta.dashboard'>>
type TC = ReturnType<typeof useTranslations<'client.conta.common'>>

/** Conta sem nada salvo ainda. */
export function PainelVazio({ t, tc }: { t: T; tc: TC }) {
    return (
        <div className="border border-dashed border-border bg-surface p-10 text-center">
            <Compass className="mx-auto mb-4 h-10 w-10 text-muted" />
            <h2 className="text-[20px] font-black mb-2">{t('emptyTitle')}</h2>
            <p className="text-[14px] text-muted max-w-sm mx-auto mb-6">
                {t('emptyDesc')}
            </p>
            <Link href="/productions" className="inline-flex items-center gap-2 bg-accent-a11y px-5 py-2.5 text-[13px] font-black text-white hover:opacity-90 transition-opacity">
                <Film size={14} /> {tc('exploreProductions')}
            </Link>
        </div>
    )
}
