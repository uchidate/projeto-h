import type { NotificationPreferences } from '@/lib/wordpress/userApi'
import type { TPerfil } from './comum'

interface Props {
    notificationPrefs: NotificationPreferences | null
    savingPrefs: boolean
    onChange: (key: keyof NotificationPreferences, value: boolean) => void
    t: TPerfil
}

export function PreferenciasDeAviso({ notificationPrefs, savingPrefs, onChange, t }: Props) {
    return (
        <div className="border border-border bg-surface p-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted mb-2">{t('notifications')}</p>
            <p className="mb-3 text-[12px] leading-relaxed text-muted">
                {t('notificationsDesc')}
            </p>
            <div className="space-y-2">
                {([
                    { key: 'savedReadings', label: t('notifSaved'), desc: t('notifSavedDesc') },
                    { key: 'watching', label: t('notifWatching'), desc: t('notifWatchingDesc') },
                ] as const).map(item => (
                    <label key={item.key} className="flex cursor-pointer items-start justify-between gap-3 border border-border bg-background p-3">
                        <span>
                            <span className="block text-[12px] font-black text-foreground">{item.label}</span>
                            <span className="text-[11px] leading-snug text-muted">{item.desc}</span>
                        </span>
                        <input
                            type="checkbox"
                            disabled={!notificationPrefs || savingPrefs}
                            checked={notificationPrefs?.[item.key] ?? true}
                            onChange={event => onChange(item.key, event.target.checked)}
                            className="mt-1 h-4 w-4 accent-accent"
                        />
                    </label>
                ))}
            </div>
        </div>
    )
}
