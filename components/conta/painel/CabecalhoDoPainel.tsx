import Link from '@/components/i18n/LocalizedLink'
import Image from 'next/image'
import { signOut } from 'next-auth/react'
import { useTranslations } from 'next-intl'
import { LogOut, User } from 'lucide-react'
import { BrandDot } from '@/components/ui/BrandDot'
import { href as rota } from '@/lib/i18n/routes'
import type { Locale } from '@/lib/i18n/config'

type T = ReturnType<typeof useTranslations<'client.conta.dashboard'>>
type TC = ReturnType<typeof useTranslations<'client.conta.common'>>

interface Props {
    user: { name: string; email: string; image: string | null }
    firstName: string
    locale: Locale
    t: T
    tc: TC
}

/** Foto, saudação, perfil e sair. */
export function CabecalhoDoPainel({ user, firstName, locale, t, tc }: Props) {
    return (
        <div className="mb-8 flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
                {user.image ? (
                    <Image src={user.image} alt={user.name} width={56} height={56} className="shrink-0 object-cover border border-border" />
                ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-accent-a11y text-xl font-black text-white">
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                )}
                <div>
                    <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-accent">{tc('wave')}</p>
                    <h1 className="text-[28px] font-black leading-tight tracking-tight">
                        {t('hello', { name: firstName })}<BrandDot />
                    </h1>
                </div>
            </div>
            <div className="flex items-center gap-2 pt-2">
                <Link href="/perfil"
                    className="flex items-center gap-1.5 border border-border px-3 py-2 text-[11px] font-black uppercase tracking-wider text-muted hover:border-accent hover:text-accent transition-colors">
                    <User size={12} /> {tc('profile')}
                </Link>
                <button onClick={() => signOut({ callbackUrl: rota('home', undefined, locale) })}
                    className="flex items-center gap-1.5 border border-border px-3 py-2 text-[11px] font-black uppercase tracking-wider text-muted hover:border-red-500 hover:text-red-500 transition-colors">
                    <LogOut size={12} /> {t('signOut')}
                </button>
            </div>
        </div>
    )
}
