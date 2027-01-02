import Link from '@/components/i18n/LocalizedLink'
import { Trophy } from 'lucide-react'
import { textosDaConquista } from '@/lib/conta/conquistas'
import type { buildUserAchievements } from '@/lib/userJourney'
import type { TConta, TPerfil } from './comum'

interface Props {
    achievements: ReturnType<typeof buildUserAchievements>
    unlockedAchievements: number
    t: TPerfil
    tc: TConta
}

export function PainelDeConquistas({ achievements, unlockedAchievements, t, tc }: Props) {
    return (
        <div className="border border-border bg-surface p-4">
            <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted">{t('achievements')}</p>
                    <p className="mt-1 text-[12px] text-muted">{t('unlocked', { done: unlockedAchievements, total: achievements.length })}</p>
                </div>
                <span className="text-[22px] font-black leading-none text-accent">{unlockedAchievements}</span>
            </div>
            <Link href="/conquistas" className="mb-3 flex items-center justify-center gap-2 border border-border bg-background px-3 py-2 text-[11px] font-black uppercase tracking-wider text-muted transition-colors hover:border-accent hover:text-accent">
                <Trophy size={13} /> {t('howTo')}
            </Link>
            <div className="space-y-2">
                {achievements.slice(0, 6).map(a0 => {
                    const a = { ...a0, ...textosDaConquista(tc, a0.id) }
                    return (
                    <Link key={a.id} href={a.href} className={`block border p-2.5 transition-colors hover:border-accent/50 ${a.done ? 'border-accent/35 bg-background' : 'border-border bg-background'}`}>
                        <div className="flex items-start gap-2.5">
                            <span className={`mt-0.5 text-[14px] font-black ${a.done ? 'text-accent' : 'text-muted'}`}>
                                {a.done ? '★' : '☆'}
                            </span>
                            <span>
                                <span className="block text-[12px] font-black text-foreground">{a.label}</span>
                                <span className="text-[11px] text-muted">{a.desc}</span>
                                <span className="mt-1 block text-[10px] font-bold text-muted">
                                    {Math.min(a.current, a.target)}/{a.target}
                                </span>
                            </span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden bg-surface">
                            <div className="h-full bg-accent" style={{ width: `${a.progress}%` }} />
                        </div>
                    </Link>
                    )
                })}
            </div>
        </div>
    )
}
