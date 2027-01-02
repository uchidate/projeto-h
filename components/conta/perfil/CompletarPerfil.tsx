import { CheckCircle2 } from 'lucide-react'
import type { TPerfil } from './comum'

interface Props {
    completion: number
    profileTasks: { label: string; done: boolean }[]
    t: TPerfil
}

export function CompletarPerfil({ completion, profileTasks, t }: Props) {
    return (
        <section className="border border-border bg-surface p-5">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-accent">{t('personalized')}</p>
                    <h2 className="mt-1 text-[20px] font-black tracking-tight">{t('completeTitle')}</h2>
                    <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-muted">
                        {t('completeDesc')}
                    </p>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                    <span className="block text-[28px] font-black leading-none text-foreground">{completion}%</span>
                    <span className="text-[10px] font-black uppercase tracking-wider text-muted">{t('completePct')}</span>
                </div>
            </div>
            <div className="mb-4 h-2 overflow-hidden bg-background">
                <div className="h-full bg-accent transition-all" style={{ width: `${completion}%` }} />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
                {profileTasks.map(task => (
                    <div key={task.label} className="flex items-center gap-2 border border-border bg-background p-3">
                        {task.done ? (
                            <CheckCircle2 size={15} className="shrink-0 text-accent" />
                        ) : (
                            <span className="h-3.5 w-3.5 shrink-0 border border-border" />
                        )}
                        <span className={`text-[12px] font-bold ${task.done ? 'text-foreground' : 'text-muted'}`}>{task.label}</span>
                    </div>
                ))}
            </div>
        </section>
    )
}
