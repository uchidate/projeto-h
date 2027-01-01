import Link from '@/components/i18n/LocalizedLink'
import { Command, Search, ShoppingBag } from 'lucide-react'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { UserMenu } from '@/components/ui/UserMenu'
import { NotificationBell } from '@/components/ui/NotificationBell'
import { AnimatedLogoLink } from './AnimatedLogoLink'
import type { T } from './comum'

interface Props {
    logoSubtitles: string[]
    homeHref: string
    isDefaultLocale: boolean
    lojaAtiva: boolean
    onOpenSearch: () => void
    t: T
}

/** Desktop: logo à esquerda; busca, Loja, tema e conta à direita. */
export function LogoEBotoes({ logoSubtitles, homeHref, isDefaultLocale, lojaAtiva, onOpenSearch, t }: Props) {
    return (
            <div className="flex h-[88px] items-end justify-between border-b-2 border-foreground px-10 pb-4">
                <AnimatedLogoLink subtitles={logoSubtitles} homeHref={homeHref} />
                <div className="flex items-center gap-2 pb-2">
                    <button
                        type="button"
                        className="flex h-9 min-w-[300px] items-center gap-2 border border-border bg-background px-3 text-left text-[12px] font-semibold text-muted transition-colors hover:border-foreground hover:text-foreground"
                        onClick={onOpenSearch}
                        aria-label={t('nav.openSearch')}
                    >
                        <Search className="h-4 w-4 shrink-0 opacity-70" />
                        <span className="min-w-0 flex-1 truncate">{t('nav.searchPlaceholder')}</span>
                        <span className="inline-flex items-center gap-1 border-l border-border pl-2 font-mono text-[10px] font-black uppercase">
                            <Command className="h-2.5 w-2.5" /> K
                        </span>
                    </button>
                    {isDefaultLocale && (
                        <Link
                            href="/loja"
                            aria-current={lojaAtiva ? 'page' : undefined}
                            className={`flex h-9 items-center gap-2 border px-3 text-[12px] font-black uppercase tracking-[0.06em] transition-colors ${
                                lojaAtiva
                                    ? 'border-accent text-accent'
                                    : 'border-border text-foreground hover:border-foreground hover:bg-surface'
                            }`}
                        >
                            <ShoppingBag className="h-4 w-4" />
                            {t('nav.shop')}
                        </Link>
                    )}
                    <ThemeToggle />
                    {/* Largura reservada: carregando, "Entrar" e sino + avatar ocupam o mesmo espaço,
                        para a busca e a Loja não pularem quando a sessão chega. */}
                    <div data-bloco-usuario className="flex min-w-24 items-center justify-end gap-2">
                        <NotificationBell />
                        <UserMenu />
                    </div>
                </div>
            </div>
    )
}
