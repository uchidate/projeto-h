import { useTranslations } from 'next-intl'
import { BookmarkCheck, BookOpen, CalendarDays, Heart, Mic2, PlayCircle, Trophy } from 'lucide-react'
import { StatCard } from './comum'

type T = ReturnType<typeof useTranslations<'client.conta.dashboard'>>

interface Props {
    t: T
    favoritesCount: number
    watchlistCount: number
    watchingCount: number
    seguidos: number
    leituras: number
    unlockedAchievements: number
    daysSinceJoin: number | null
}

/** Os números do topo: favoritos, lista, seguindo, leituras, conquistas e dias. */
export function NumerosDoPainel({ t, favoritesCount, watchlistCount, watchingCount, seguidos, leituras, unlockedAchievements, daysSinceJoin }: Props) {
    return (
        <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard icon={Heart} label={t('stat.favorites')} value={favoritesCount} href="/minhas-listas?tab=favoritos" />
            <StatCard icon={BookmarkCheck} label={t('stat.want')} value={watchlistCount} href="/minhas-listas?tab=lista" />
            <StatCard icon={PlayCircle} label={t('stat.watching')} value={watchingCount} href="/minhas-listas?tab=assistindo" />
            <StatCard icon={Mic2} label={t('stat.following')} value={seguidos} href="/perfil" />
            <StatCard icon={BookOpen} label={t('stat.readings')} value={leituras} href="#leituras-salvas" />
            <StatCard icon={Trophy} label={t('stat.achievements')} value={unlockedAchievements} href="/conquistas" />
            {daysSinceJoin !== null && (
                <StatCard icon={CalendarDays} label={t('stat.days')} value={daysSinceJoin} href="/perfil" />
            )}
        </div>
    )
}
