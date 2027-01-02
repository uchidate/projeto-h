import Link from '@/components/i18n/LocalizedLink'
import { useTranslations } from 'next-intl'
import { Sparkles } from 'lucide-react'

type T = ReturnType<typeof useTranslations<'client.conta.dashboard'>>

interface Props {
    t: T
    profileLevel: string
    isEmpty: boolean
    collectionTotal: number
    nextFavoriteGoal: number | null
    favoriteProgressGoal: number
    favoriteProgress: number
    favoritesCount: number
}

/** Nível do perfil, convite para descobrir e a barra da meta de favoritos. */
export function ResumoDoMomento({ t, profileLevel, isEmpty, collectionTotal, nextFavoriteGoal, favoriteProgressGoal, favoriteProgress, favoritesCount }: Props) {
    return (
        <section className="border border-border bg-surface p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-accent">{t('moment')}</p>
                    <h2 className="mt-1 text-[22px] font-black tracking-tight">{profileLevel}</h2>
                    <p className="mt-1 max-w-xl text-[14px] leading-relaxed text-muted">
                        {isEmpty ? t('emptyIntro') : t('savedIntro', { count: collectionTotal })}
                    </p>
                </div>
                <Link href="/productions" className="inline-flex shrink-0 items-center justify-center gap-2 bg-accent-a11y px-4 py-2.5 text-[12px] font-black uppercase tracking-wider text-white transition-opacity hover:opacity-90">
                    {t('discover')} <Sparkles size={14} />
                </Link>
            </div>
            <div className="mt-5 border border-border bg-background p-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-[12px] font-black text-foreground">
                        {nextFavoriteGoal ? t('goal', { count: nextFavoriteGoal }) : t('goalDone')}
                    </span>
                    <span className="text-[11px] font-bold text-muted">{favoritesCount}/{favoriteProgressGoal}</span>
                </div>
                <div className="h-2 overflow-hidden bg-surface">
                    <div className="h-full bg-accent transition-all" style={{ width: `${favoriteProgress}%` }} />
                </div>
            </div>
        </section>
    )
}
