'use client'

import { useLocale, useTranslations } from 'next-intl'
import { BookmarkCheck, BookOpen, Heart, PlayCircle, Search, Users } from 'lucide-react'
import { SecaoDoPainel, LinkDeSecao } from '@/components/conta/SecaoDoPainel'
import { GradeDeProducoes } from '@/components/conta/GradeDeProducoes'
import { GradeDePosts } from '@/components/conta/PostMiniCard'
import type { WPArtist, WPGroup, WPProduction, WPPost } from '@/lib/wordpress/types'
import { buildUserAchievements } from '@/lib/userJourney'
import type { Locale } from '@/lib/i18n/config'
import { CabecalhoDoPainel } from './painel/CabecalhoDoPainel'
import type { DashboardAction } from './painel/comum'
import { NumerosDoPainel } from './painel/NumerosDoPainel'
import { PainelVazio } from './painel/PainelVazio'
import { ProximosPassos } from './painel/ProximosPassos'
import { ResumoDoMomento } from './painel/ResumoDoMomento'
import { SeguidosDoPainel } from './painel/SeguidosDoPainel'

interface Props {
    user: { name: string; email: string; image: string | null }
    stats: {
        favoritesCount: number
        watchlistCount: number
        joinDate: string
        daysSinceJoin: number | null
        statusCounts?: { want: number; watching: number; watched: number }
        contentCounts?: { production: number; artist: number; group: number; post: number }
        contentStateCounts?: { favorite: number; following: number; saved: number; read: number }
    }
    favProductions: WPProduction[]
    watchProductions: WPProduction[]
    watchingProductions: WPProduction[]
    savedPosts: WPPost[]
    readPosts: WPPost[]
    followedArtists: WPArtist[]
    followedGroups: WPGroup[]
    latestPosts: WPPost[]
}


export function DashboardClient({ user, stats, favProductions, watchProductions, watchingProductions, savedPosts, readPosts, followedArtists, followedGroups, latestPosts }: Props) {
    const t = useTranslations('client.conta.dashboard')
    const tc = useTranslations('client.conta.common')
    const locale = useLocale() as Locale
    const firstName = user.name.split(' ')[0]
    const savedReadings = stats.contentStateCounts?.saved ?? savedPosts.length
    const readArticles = stats.contentStateCounts?.read ?? readPosts.length
    const followedTotal = (stats.contentCounts?.artist ?? 0) + (stats.contentCounts?.group ?? 0)
    const isEmpty = stats.favoritesCount === 0 && stats.watchlistCount === 0 && savedReadings === 0 && readArticles === 0 && followedTotal === 0
    const collectionTotal = stats.favoritesCount + stats.watchlistCount
    const watchingCount = stats.statusCounts?.watching ?? 0
    const watchedCount = stats.statusCounts?.watched ?? 0
    const followedArtistCount = stats.contentCounts?.artist ?? 0
    const followedGroupCount = stats.contentCounts?.group ?? 0
    const profileLevel = collectionTotal >= 20 ? t('levelTop') : collectionTotal >= 8 ? t('levelHigh') : collectionTotal >= 1 ? t('levelStart') : t('levelNew')
    const nextFavoriteGoal = stats.favoritesCount >= 20 ? null : stats.favoritesCount >= 5 ? 20 : stats.favoritesCount >= 1 ? 5 : 1
    const favoriteProgressGoal = nextFavoriteGoal ?? stats.favoritesCount
    const favoriteProgress = favoriteProgressGoal > 0
        ? Math.min(100, Math.round((stats.favoritesCount / favoriteProgressGoal) * 100))
        : 100
    const achievements = buildUserAchievements(stats)
    const unlockedAchievements = achievements.filter(item => item.done).length
    const seguidos = followedArtistCount + followedGroupCount
    const nextActions: DashboardAction[] = [
        {
            label: stats.favoritesCount > 0 ? t('act.favRevisit') : t('act.favFirst'),
            description: stats.favoritesCount > 0 ? t('act.favRevisitDesc') : t('act.favFirstDesc'),
            href: stats.favoritesCount > 0 ? '/minhas-listas?tab=favoritos' : '/productions',
            icon: Heart,
            done: stats.favoritesCount > 0,
        },
        {
            label: stats.watchlistCount > 0 ? t('act.wantOrganize') : t('act.wantCreate'),
            description: stats.watchlistCount > 0 ? t('act.wantOrganizeDesc') : t('act.wantCreateDesc'),
            href: stats.watchlistCount > 0 ? '/minhas-listas?tab=lista' : '/productions',
            icon: BookmarkCheck,
            done: stats.watchlistCount > 0,
        },
        {
            label: watchingCount > 0 ? t('act.watchContinue') : t('act.watchMark'),
            description: watchingCount > 0 ? t('act.watchContinueDesc', { count: watchingCount }) : t('act.watchMarkDesc'),
            href: watchingCount > 0 ? '/minhas-listas?tab=assistindo' : '/productions',
            icon: PlayCircle,
            done: watchingCount > 0,
        },
        {
            label: seguidos > 0 ? t('act.followKeep') : t('act.followStart'),
            description: seguidos > 0 ? t('act.followKeepDesc', { count: seguidos }) : t('act.followStartDesc'),
            href: followedGroupCount > followedArtistCount ? '/groups' : '/artists',
            icon: Users,
            done: seguidos > 0,
        },
        {
            label: savedReadings > 0 ? t('act.readResume') : t('act.readSave'),
            description: savedReadings > 0 ? t('act.readResumeDesc', { count: savedReadings }) : t('act.readSaveDesc'),
            href: savedReadings > 0 ? '#leituras-salvas' : '/blog',
            icon: BookOpen,
            done: savedReadings > 0,
        },
        {
            label: t('act.explore'),
            description: watchedCount > 0 ? t('act.exploreWatched') : latestPosts.length > 0 ? t('act.exploreLatest') : t('act.exploreDefault'),
            href: latestPosts.length > 0 ? '/blog' : '/productions',
            icon: Search,
        },
    ]

    return (
        <div className="page-wrap py-8 lg:py-12">
            {/* Header */}
            <CabecalhoDoPainel user={user} firstName={firstName} locale={locale} t={t} tc={tc} />

            <div className="mb-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
                <ResumoDoMomento t={t} profileLevel={profileLevel} isEmpty={isEmpty} collectionTotal={collectionTotal} nextFavoriteGoal={nextFavoriteGoal}
                    favoriteProgressGoal={favoriteProgressGoal} favoriteProgress={favoriteProgress} favoritesCount={stats.favoritesCount} />

                <ProximosPassos t={t} nextActions={nextActions} />
            </div>

            {/* Stats */}
            <NumerosDoPainel t={t} favoritesCount={stats.favoritesCount} watchlistCount={stats.watchlistCount} watchingCount={watchingCount}
                seguidos={followedArtistCount + followedGroupCount} leituras={savedReadings + readArticles} unlockedAchievements={unlockedAchievements} daysSinceJoin={stats.daysSinceJoin} />

            {isEmpty ? (
                <PainelVazio t={t} tc={tc} />
            ) : (
                <div className="space-y-10">
                    {favProductions.length > 0 && (
                        <SecaoDoPainel eyebrow={tc('collection')} title={t('favRecent')} acao={<LinkDeSecao href="/minhas-listas?tab=favoritos">{tc('seeAll')}</LinkDeSecao>}>
                            <GradeDeProducoes producoes={favProductions} />
                        </SecaoDoPainel>
                    )}

                    {watchingProductions.length > 0 && (
                        <SecaoDoPainel eyebrow={t('continuity')} title={t('continueWatching')} acao={<LinkDeSecao href="/minhas-listas?tab=assistindo">{tc('seeAll')}</LinkDeSecao>}>
                            <GradeDeProducoes producoes={watchingProductions} />
                        </SecaoDoPainel>
                    )}

                    {watchProductions.length > 0 && (
                        <SecaoDoPainel eyebrow={t('list')} title={t('wantTitle')} acao={<LinkDeSecao href="/minhas-listas?tab=lista">{tc('seeAll')}</LinkDeSecao>}>
                            <GradeDeProducoes producoes={watchProductions} />
                        </SecaoDoPainel>
                    )}

                    {(followedArtists.length > 0 || followedGroups.length > 0) && (
                        <SeguidosDoPainel t={t} tc={tc} followedArtists={followedArtists} followedGroups={followedGroups} />
                    )}

                    {savedPosts.length > 0 && (
                        <SecaoDoPainel id="leituras-salvas" eyebrow={t('library')} title={t('savedToRead')} acao={<LinkDeSecao href="/blog">{tc('seeBlog')}</LinkDeSecao>}>
                            <GradeDePosts posts={savedPosts} nota={t('savedLabel')} />
                        </SecaoDoPainel>
                    )}

                    {readPosts.length > 0 && (
                        <SecaoDoPainel eyebrow={t('history')} title={t('recentlyRead')} acao={<LinkDeSecao href="/blog">{tc('seeBlog')}</LinkDeSecao>}>
                            <GradeDePosts posts={readPosts} nota={t('readLabel')} />
                        </SecaoDoPainel>
                    )}

                    {latestPosts.length > 0 && (
                        <SecaoDoPainel eyebrow={t('blog')} title={t('recentReadings')} acao={<LinkDeSecao href="/blog">{tc('seeBlog')}</LinkDeSecao>}>
                            <GradeDePosts posts={latestPosts} />
                        </SecaoDoPainel>
                    )}
                </div>
            )}
        </div>
    )
}
