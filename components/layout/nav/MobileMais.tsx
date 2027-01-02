'use client'
/* eslint-disable react-hooks/set-state-in-effect -- o portal monta no cliente e a folha fecha ao navegar */

import { semPrefixoPt } from '@/lib/i18n/endereco-pt.mjs'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from '@/components/i18n/LocalizedLink'
import { usePathname } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { BookOpen, CalendarDays, Clapperboard, Compass, Heart, HelpCircle, Landmark, Menu, Newspaper, Search, ShoppingBag, ArrowRight, User, Users, Utensils, X, type LucideIcon } from 'lucide-react'
import { trackMenuOpen } from '@/lib/analytics'
import { useQuickSearch } from '@/lib/hooks/useQuickSearch'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'
import { SITE_NAME } from '@/lib/constants/site'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { NotificationBell } from '@/components/ui/NotificationBell'
import { SeletorIdioma } from '@/components/i18n/SeletorIdioma'

interface NavLink { label: string; href: string }

/**
 * Menu do cabeçalho do celular: o site todo numa tela, sem rolagem. Busca, as quatro seções principais, as demais,
 * a Loja e os controles de tema, idioma e avisos. Abre cheio e de cima para baixo (2026-12-05): o anúncio âncora do
 * Google fica no rodapé e cobria a parte de baixo da folha. Fecha no X, com Esc ou ao navegar.
 * O ícone e o destaque de cada item saem do endereço, porque em português a lista vem do WordPress.
 */
const ICONES: [RegExp, LucideIcon][] = [
    [/\/productions/, Clapperboard], [/\/artists/, User], [/\/groups/, Users], [/\/blog/, Newspaper],
    [/\/(guias|guides)/, BookOpen], [/cultura/, Landmark], [/\/(comidas|foods)/, Utensils], [/fandoms/, Heart],
    [/\/(calendario|calendar)/, CalendarDays], [/\/quiz/, HelpCircle],
]
const iconeDe = (href: string): LucideIcon => ICONES.find(([padrao]) => padrao.test(href))?.[1] ?? Compass
const PRINCIPAIS = /\/(productions|artists|groups|blog)\/?$/

export function MobileMais({ links, destacado = false }: { links: NavLink[]; destacado?: boolean }) {
    const [aberto, setAberto] = useState(false)
    const [montado, setMontado] = useState(false)
    const pathname = usePathname()
    const t = useTranslations('client')
    const isDefaultLocale = useLocale() === DEFAULT_LOCALE
    const abrirBusca = useQuickSearch(state => state.open)

    useEffect(() => { setMontado(true) }, [])
    useEffect(() => { setAberto(false) }, [pathname])
    useEffect(() => {
        if (!aberto) return
        const fecharComEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false) }
        document.addEventListener('keydown', fecharComEsc)
        document.body.style.overflow = 'hidden'
        return () => { document.removeEventListener('keydown', fecharComEsc); document.body.style.overflow = '' }
    }, [aberto])

    const atual = pathname ? semPrefixoPt(pathname) : pathname
    const ativo = (href: string) => (href === '/' ? atual === '/' : atual === href || atual?.startsWith(`${href}/`))
    const buscar = () => {
        setAberto(false)
        abrirBusca()
        window.dispatchEvent(new Event('quick-search:open'))
    }
    const principais = links.filter(link => PRINCIPAIS.test(link.href))
    const demais = links.filter(link => !PRINCIPAIS.test(link.href))

    const folha = aberto && montado ? createPortal(
        // data-bloco: os toques nos itens entram na medição de recirculação (antes a folha ficava fora do bloco "menu" e era cega).
        // O respiro de baixo deixa o conteúdo rolar acima do anúncio âncora em tela baixa.
        <div data-bloco="menu-folha" className="fixed inset-0 z-9999 overflow-y-auto overscroll-contain bg-background pb-36 lg:hidden" role="dialog" aria-modal="true" aria-label={t('nav.menu')}>
            <div className="flex items-center gap-1 pl-5 pr-2 pt-[max(10px,env(safe-area-inset-top))]">
                <button type="button" onClick={buscar} className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-border-strong bg-surface px-4 text-left text-[15px] text-muted">
                    <Search size={18} className="shrink-0" aria-hidden /><span className="truncate">{t('nav.searchShort')}</span>
                </button>
                <button type="button" onClick={() => setAberto(false)} aria-label={t('nav.closeMenu')} className="flex h-11 w-11 shrink-0 items-center justify-center text-muted hover:text-foreground">
                    <X size={22} />
                </button>
            </div>
            <nav aria-label={t('nav.sections')} className="px-5">
                {principais.length > 0 && (
                    <ul className="mt-4 grid grid-cols-4 gap-2">
                        {principais.map(({ label, href }) => {
                            const Icone = iconeDe(href)
                            return (
                                <li key={href} className="min-w-0">
                                    <Link href={href} aria-current={ativo(href) ? 'page' : undefined} className="flex flex-col items-center gap-1.5 text-center">
                                        <span className={`flex h-[60px] w-[60px] items-center justify-center rounded-full ${ativo(href) ? 'bg-accent text-[#0d0b0f]' : 'bg-accent/10 text-accent-a11y'}`}><Icone size={25} aria-hidden /></span>
                                        <span className={`line-clamp-2 text-[12.5px] font-bold leading-tight ${ativo(href) ? 'text-accent-a11y' : 'text-foreground'}`}>{label}</span>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                )}
                {demais.length > 0 && (
                    <>
                        <p className="mb-2 mt-4 flex items-center gap-2 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">
                            <span aria-hidden className="h-3.5 w-[3px] bg-accent" />{t('nav.groupExplore')}
                        </p>
                        <ul className="grid grid-cols-3 gap-2">
                            {demais.map(({ label, href }) => {
                                const Icone = iconeDe(href)
                                return (
                                    <li key={href} className="min-w-0">
                                        <Link href={href} aria-current={ativo(href) ? 'page' : undefined} className={`flex h-16 flex-col items-center justify-center gap-1.5 rounded-[10px] border bg-surface px-1 text-center text-[13px] font-semibold leading-tight ${ativo(href) ? 'border-accent-a11y text-accent-a11y' : 'border-border text-foreground'}`}>
                                            <Icone size={20} className="shrink-0 text-accent-a11y" aria-hidden /><span className="line-clamp-1 max-w-full">{label}</span>
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    </>
                )}
                {isDefaultLocale && (
                    <Link href="/loja" aria-current={ativo('/loja') ? 'page' : undefined} className="mt-3 flex h-[60px] items-center gap-3 rounded-xl bg-linear-to-r from-[#b80f60] to-[#d6146f] px-4 text-white">
                        <ShoppingBag size={23} className="shrink-0" aria-hidden />
                        <span className="min-w-0">
                            <span className="block text-[16px] font-extrabold leading-tight">{t('nav.shop')}</span>
                            <span className="block truncate text-[12px]">{t('nav.shopHint')}</span>
                        </span>
                        <ArrowRight size={20} className="ml-auto shrink-0" aria-hidden />
                    </Link>
                )}
            </nav>
            <div className="mx-5 mt-3 flex items-center justify-between gap-3 border-t border-border pt-3">
                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    {/* Só ocupa lugar quando o sino existe (visitante logado). */}
                    <span className="hidden has-[button]:block"><NotificationBell /></span>
                </div>
                <SeletorIdioma />
            </div>
            {isDefaultLocale && (
                <Link href="/about" className="mx-auto mt-2 block w-fit px-3 py-1 text-[12px] text-muted hover:text-foreground">{t('nav.about', { site: SITE_NAME })}</Link>
            )}
        </div>,
        document.body,
    ) : null

    return (
        <>
            <button
                type="button"
                onClick={() => { setAberto(true); trackMenuOpen() }}
                aria-expanded={aberto}
                aria-haspopup="dialog"
                className={`flex min-w-0 items-center justify-center gap-1 border-b-2 px-0.5 text-[12px] tracking-[-0.01em] transition-colors min-[360px]:gap-1.5 min-[360px]:text-[13px] ${destacado ? 'border-accent-a11y font-extrabold text-accent-a11y' : 'border-transparent font-semibold text-foreground hover:text-accent'}`}
            >
                <Menu size={15} aria-hidden className="shrink-0" />
                <span className="truncate">{t('nav.menuButton')}</span>
            </button>
            {folha}
        </>
    )
}
