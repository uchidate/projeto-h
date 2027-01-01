'use client'

import { intlLocale } from '@/lib/i18n/format'
import { useEffect, useState } from 'react'
import { BookmarkCheck, BookOpen, Compass, Heart, Mic2, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { getNotificationPreferences, updateNotificationPreferences, updateProfile, type NotificationPreferences } from '@/lib/wordpress/userApi'
import { buildUserAchievements } from '@/lib/userJourney'
import type { Locale } from '@/lib/i18n/config'
import { IndicadorDaConta, CartaoDeAtalho } from '@/components/conta/AtalhosDaConta'
import { CabecalhoDoPerfil } from '@/components/features/perfil/CabecalhoDoPerfil'
import { TorcidasDoPerfil } from '@/components/features/perfil/TorcidasDoPerfil'
import { CompletarPerfil } from '@/components/features/perfil/CompletarPerfil'
import { PainelDeConquistas } from '@/components/features/perfil/PainelDeConquistas'
import { PreferenciasDeAviso } from '@/components/features/perfil/PreferenciasDeAviso'

export interface TorcidaDoPerfil { slug: string; nome: string; cor: string; grupo: string }

interface Props {
    user: { name: string; email: string; image: string | null; bio: string }
    stats: {
        favoritesCount: number
        watchlistCount: number
        joinDate: string
        profileCompletion?: number
        profileTasks?: { label: string; done: boolean }[]
        contentCounts?: { production: number; artist: number; group: number; post: number }
        contentStateCounts?: { favorite: number; following: number; saved: number; read: number }
    }
    /** Torcidas cujo grupo o usuário segue na conta — é a mesma marcação de /fandoms, não um dado à parte. */
    torcidas?: TorcidaDoPerfil[]
}

export function PerfilClient({ user, stats, torcidas = [] }: Props) {
    const router = useRouter()
    const t = useTranslations('client.conta.perfil')
    const tc = useTranslations('client.conta')
    const locale = useLocale()
    const [editing, setEditing] = useState(false)
    const [name, setName] = useState(user.name)
    const [bio, setBio] = useState(user.bio)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences | null>(null)
    const [savingPrefs, setSavingPrefs] = useState(false)

    const memberSince = stats.joinDate
        ? new Date(stats.joinDate).toLocaleDateString(intlLocale(locale as Locale), { month: 'long', year: 'numeric' })
        : null
    const followedArtists = stats.contentCounts?.artist ?? 0
    const followedGroups = stats.contentCounts?.group ?? 0
    const savedReadings = stats.contentStateCounts?.saved ?? 0
    const readArticles = stats.contentStateCounts?.read ?? 0
    const followingCount = followedArtists + followedGroups
    const fallbackProfileTasks = [
        { label: t('task.name'), done: name.trim().length > 0 },
        { label: t('task.bio'), done: bio.trim().length >= 20 },
        { label: t('task.favorite'), done: stats.favoritesCount > 0 },
        { label: t('task.want'), done: stats.watchlistCount > 0 },
        { label: t('task.follow'), done: followingCount > 0 },
        { label: t('task.reading'), done: savedReadings > 0 || readArticles > 0 },
        { label: t('task.fandom'), done: torcidas.length > 0 },
    ]
    const profileTasks = fallbackProfileTasks
    const completedTasks = profileTasks.filter(task => task.done).length
    const completion = Math.round((completedTasks / profileTasks.length) * 100)

    const achievements = buildUserAchievements(stats)
    const unlockedAchievements = achievements.filter(a => a.done).length

    useEffect(() => {
        getNotificationPreferences()
            .then(setNotificationPrefs)
            .catch(() => null)
    }, [])

    async function handleNotificationPreference(key: keyof NotificationPreferences, value: boolean) {
        if (!notificationPrefs) return
        const next = { ...notificationPrefs, [key]: value }
        setNotificationPrefs(next)
        setSavingPrefs(true)
        try {
            const saved = await updateNotificationPreferences(null, { [key]: value })
            setNotificationPrefs(saved)
        } catch {
            setNotificationPrefs(notificationPrefs)
        } finally {
            setSavingPrefs(false)
        }
    }

    async function handleSave() {
        setSaving(true)
        setError('')
        try {
            await updateProfile(null, { name, bio })
            setEditing(false)
            router.refresh()
        } catch {
            setError(t('saveError'))
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="page-wrap py-8 lg:py-12">
            {/* Header */}
            <CabecalhoDoPerfil user={user} editing={editing} name={name} bio={bio} saving={saving} error={error} memberSince={memberSince}
                onNameChange={setName} onBioChange={setBio} onSave={handleSave} onEdit={() => setEditing(true)}
                onCancel={() => { setEditing(false); setName(user.name); setBio(user.bio) }} t={t} tc={tc} />

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                {/* Stats + Links */}
                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                        <IndicadorDaConta href="/minhas-listas?tab=favoritos" icone={Heart} valor={stats.favoritesCount} rotulo={t('favorites')} />
                        <IndicadorDaConta href="/minhas-listas?tab=lista" icone={BookmarkCheck} classeIcone="text-foreground" valor={stats.watchlistCount} rotulo={t('want')} />
                        <IndicadorDaConta href="/dashboard" valor={tc('common.wave')} rotulo={t('overview')} />
                        <IndicadorDaConta href="/artists" icone={Mic2} valor={followingCount} rotulo={t('following')} />
                        <IndicadorDaConta href="/dashboard#leituras-salvas" icone={BookOpen} valor={savedReadings + readArticles} rotulo={t('readings')} />
                    </div>

                    <TorcidasDoPerfil torcidas={torcidas} t={t} />

                    <CompletarPerfil completion={completion} profileTasks={profileTasks} t={t} />

                    <section className="grid gap-3 sm:grid-cols-2">
                        <CartaoDeAtalho href="/productions" icone={Compass} titulo={t('cta.discover')} descricao={t('cta.discoverDesc')} />
                        <CartaoDeAtalho href="/blog" icone={Sparkles} titulo={t('cta.guides')} descricao={t('cta.guidesDesc')} />
                        <CartaoDeAtalho href="/groups" icone={Users} titulo={t('cta.groups')} descricao={t('cta.groupsDesc')} />
                        <CartaoDeAtalho href="/artists" icone={Mic2} titulo={t('cta.artists')} descricao={t('cta.artistsDesc')} />
                    </section>
                </div>

                {/* Conquistas */}
                <aside className="space-y-4">
                    <PainelDeConquistas achievements={achievements} unlockedAchievements={unlockedAchievements} t={t} tc={tc} />


                    <div className="border border-border bg-surface p-4">
                        <div className="mb-2 flex items-center gap-2">
                            <ShieldCheck size={15} className="text-accent" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted">{t('synced')}</p>
                        </div>
                        <p className="text-[13px] leading-relaxed text-muted">
                            {t('syncedDesc')}
                        </p>
                    </div>

                    <PreferenciasDeAviso notificationPrefs={notificationPrefs} savingPrefs={savingPrefs} onChange={handleNotificationPreference} t={t} />
                </aside>
            </div>
        </div>
    )
}
