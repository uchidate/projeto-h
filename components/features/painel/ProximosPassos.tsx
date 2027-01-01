import Link from '@/components/i18n/LocalizedLink'
import { useTranslations } from 'next-intl'
import { CheckCircle2, ChevronRight } from 'lucide-react'
import type { DashboardAction } from './comum'

type T = ReturnType<typeof useTranslations<'client.conta.dashboard'>>

/** A lista de próximos passos sugeridos. */
export function ProximosPassos({ t, nextActions }: { t: T; nextActions: DashboardAction[] }) {
    return (
        <section className="border border-border bg-surface p-5">
            <p className="mb-3 font-mono text-[10px] font-black uppercase tracking-[0.16em] text-muted">{t('nextSteps')}</p>
            <div className="space-y-2">
                {nextActions.map(({ label, description, href, icon: Icon, done }) => (
                    <Link key={label} href={href} className="group flex items-start gap-3 border border-border bg-background p-3 transition-colors hover:border-accent/50">
                        <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center ${done ? 'bg-accent-a11y text-white' : 'bg-surface text-muted group-hover:text-accent'}`}>
                            {done ? <CheckCircle2 size={15} /> : <Icon size={15} />}
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block text-[13px] font-black text-foreground group-hover:text-accent">{label}</span>
                            <span className="mt-0.5 block text-[12px] leading-snug text-muted">{description}</span>
                        </span>
                        <ChevronRight size={14} className="mt-2 text-muted group-hover:text-accent" />
                    </Link>
                ))}
            </div>
        </section>
    )
}
