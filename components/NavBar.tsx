'use client'

import { rotaPertenceAoItem } from '@/lib/temas'
import { useLocale, useTranslations } from 'next-intl'
import { intlLocale } from '@/lib/i18n/format'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'
import Link from '@/components/i18n/LocalizedLink'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Command, Search, ShoppingBag } from 'lucide-react'
import { MobileMais } from '@/components/features/MobileMais'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useQuickSearch } from '@/lib/hooks/useQuickSearch'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandDot } from '@/components/ui/BrandDot'
import { QuickSearchMount } from '@/components/features/QuickSearchMount'
import { UserMenu } from '@/components/ui/UserMenu'
import { NotificationBell } from '@/components/ui/NotificationBell'
import { SeletorIdioma } from '@/components/i18n/SeletorIdioma'
import { SITE_NAME } from '@/lib/constants/site'
import type { SiteLink } from '@/lib/wordpress/site-settings'


function AnimatedLogoLink({ subtitles, homeHref }: { subtitles: string[]; homeHref: string }) {
    const [si, setSi] = useState(0)
    const [text, setText] = useState(subtitles[0] ?? '')
    const [deleting, setDeleting] = useState(false)
    const pos = useRef((subtitles[0] ?? '').length)

    useEffect(() => {
        const target = subtitles[si] ?? subtitles[0] ?? ''
        let timeout: ReturnType<typeof setTimeout>
        if (!deleting) {
            if (pos.current < target.length) {
                timeout = setTimeout(() => { pos.current++; setText(target.slice(0, pos.current)) }, 40)
            } else {
                timeout = setTimeout(() => setDeleting(true), 8000)
            }
        } else {
            if (pos.current > 0) {
                timeout = setTimeout(() => { pos.current--; setText(target.slice(0, pos.current)) }, 22)
            } else {
                setDeleting(false)
                setSi(i => (i + 1) % Math.max(subtitles.length, 1))
            }
        }
        return () => clearTimeout(timeout)
    }, [text, deleting, si, subtitles])

    return (
        <Link href={homeHref} className="flex items-end gap-5">
            <div className="mb-1 shrink-0 text-foreground">
                <BrandMark size={56} />
            </div>
            <div>
                {/* leading-none + pb garante alinhamento sem style inline */}
                <span className="block text-[40px] font-black leading-[0.86] tracking-[-0.055em] text-foreground">
                    {SITE_NAME}<BrandDot />
                </span>
                <span className="mt-1.5 block text-[13px] font-semibold tracking-[-0.02em] text-muted min-w-[300px]">
                    {text}<span className="opacity-60 animate-pulse">|</span>
                </span>
            </div>
        </Link>
    )
}

function formatEditionDate(now = new Date()) {
    const date = new Intl.DateTimeFormat(intlLocale(), {
        weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
    }).format(now)
    const seul = now.toLocaleTimeString(intlLocale(), { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false })
    const sp = now.toLocaleTimeString(intlLocale(), { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false })
    return `${date} · seul ${seul} · são paulo ${sp}`
}

const NavBar = ({
    navLinks,
    logoSubtitles,
}: {
    navLinks: SiteLink[]
    logoSubtitles: string[]
}) => {
    const navRef = useRef<HTMLElement | null>(null)
    // Faixa de data + linha do logo (desktop): é o que sobe quando o cabeçalho recolhe.
    const topoDesktopRef = useRef<HTMLDivElement | null>(null)
    const pathname = usePathname()
    // Lida no cliente, sem useSearchParams, para não tornar dinâmicas as páginas estáticas que têm o menu.
    // No servidor e na hidratação vale null; a navegação troca o pathname e re-renderiza.
    const categoriaBlog = useSyncExternalStore(
        () => () => {},
        () => new URLSearchParams(window.location.search).get('category'),
        () => null,
    )
    const [isScrolled, setIsScrolled] = useState(false)
    const [isHidden, setIsHidden] = useState(false)
    const [recolhido, setRecolhido] = useState(false)
    const openSearch = useQuickSearch((state) => state.open)
    const t = useTranslations('client')
    // A Loja e as rotas do menu do WordPress só existem em português; fora dele
    // o cabeçalho não oferece o que levaria a uma página em outro idioma.
    const locale = useLocale()
    const isDefaultLocale = locale === DEFAULT_LOCALE
    // O logo leva a home do idioma da pagina: em /en, a /en, nao ao portugues.
    const homeHref = isDefaultLocale ? '/' : `/${locale}`
    const [editionDate, setEditionDate] = useState('')

    /* A Loja saiu da lista de navegação e virou botão próprio no cabeçalho:
       comércio e conteúdo competiam pelo mesmo tipo de slot. O filtro mantém o
       item fora da lista mesmo enquanto o WordPress ainda o devolve — sem ele,
       "Loja" apareceria duas vezes até a configuração remota ser atualizada. */
    const contentLinks = navLinks.filter(link => link.href !== '/loja')
    // Desktop: Calendário e Quiz vão para a direita da barra; o restante segue à esquerda.
    const vaiParaDireita = (href: string) => /\/(calendario|calendar|quiz)\/?$/.test(href)
    const linksDireita = contentLinks.filter(link => vaiParaDireita(link.href))
    const linksEsquerda = contentLinks.filter(link => !vaiParaDireita(link.href))

    useEffect(() => {
        const tick = () => setEditionDate(formatEditionDate())
        tick()
        const now = new Date()
        const msToNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds()
        const t = setTimeout(() => {
            tick()
            const iv = setInterval(tick, 60_000)
            return () => clearInterval(iv)
        }, msToNextMinute)
        return () => clearTimeout(t)
    }, [])

    useEffect(() => {
        // Auto-hide no mobile: rolou pra baixo além da 1ª dobra → navbar +
        // faixa de categorias deslizam pra fora (125px de tela de volta —
        // medido em print real: eram 27% de chrome fixo no perfil de
        // artista); qualquer rolagem pra cima traz de volta. Desktop nunca
        // esconde (o guard de matchMedia também protege --site-header-h,
        // que os stickies de desktop consomem).
        let lastY = window.scrollY
        const handleScroll = () => {
            const y = window.scrollY
            setIsScrolled(y > 0)
            // innerWidth como fallback: jsdom (testes) e browsers antigos não
            // têm matchMedia — sem o guard, um scroll disparado em teste
            // derrubava o vitest inteiro com unhandled TypeError.
            const isMobile = typeof window.matchMedia === 'function'
                ? window.matchMedia('(max-width: 1023px)').matches
                : window.innerWidth < 1024
            // Desktop: ao descer, sobem a faixa de data e o logo (120px) e fica só a barra
            // do menu (48px); ao subir, volta tudo. Simulação de 2026-11-18 (1366×768): o
            // cabeçalho inteiro + a barra do artigo tapavam ~31% da tela durante a leitura,
            // e com a âncora do anúncio sobrava metade da tela para o texto.
            if (!isMobile) {
                setIsHidden(false)
                if (y < lastY - 2 || y <= 160) setRecolhido(false)
                else if (y > lastY + 2 && y > 160) setRecolhido(true)
            }
            else if (y < lastY - 2 || y <= 150) { setIsHidden(false); setRecolhido(false) }
            else if (y > lastY + 2 && y > 150) { setIsHidden(true) }
            lastY = y
        }
        window.addEventListener('scroll', handleScroll, { passive: true })
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    useEffect(() => {
        const root = document.documentElement
        const nav = navRef.current
        if (!nav) return
        const update = () => {
            // offsetHeight, não getBoundingClientRect: com `zoom` no body (desktop, ver
            // globals.css) o retângulo vem em pixels de tela e a variável, usada em
            // `top`/`height` dentro do body, seria multiplicada de novo — a barra
            // de leitura ficava 12% abaixo do cabeçalho, com um vão no meio.
            const altura = Math.ceil(nav.offsetHeight)
            // ESPACO RESERVADO — constante, nunca zero.
            //
            // O .navbar-spacer usa esta variavel como `height` e vive NO FLUXO
            // do documento. Enquanto ela ia a zero ao esconder o nav, o
            // espacador colapsava de 164px para nada e a pagina inteira saltava;
            // ao rolar de volta, saltava de novo. Medido em 2026-09-10: CLS de
            // 23,3 numa sessao com rolagem, 100% atribuido ao <main>, contra
            // 0,000 sem rolar nenhuma vez.
            //
            // O nav e `fixed`: escondê-lo e efeito visual e nao pode mexer no
            // fluxo. Por isso o espaco reservado nao muda.
            root.style.setProperty('--site-header-h', `${altura}px`)
            // DESLOCAMENTO VISUAL — este sim vai a zero.
            //
            // Serve apenas para `transform`, que roda no compositor e nao gera
            // deslocamento de layout. Nunca use em `top`, `height` ou `margin`:
            // animar essas propriedades recalcula layout a cada quadro, que foi
            // como as barras fixas contribuiam com um deslocamento a cada 33ms.
            // No desktop recolhido sobe só o topo (data + logo); a barra do menu fica.
            const topo = Math.ceil(topoDesktopRef.current?.offsetHeight ?? 0)
            root.style.setProperty('--site-header-offset', isHidden ? `-${altura}px` : recolhido && topo > 0 ? `-${topo}px` : '0px')
        }
        update()
        const ro = new ResizeObserver(update)
        ro.observe(nav)
        window.addEventListener('resize', update)
        return () => {
            ro.disconnect()
            window.removeEventListener('resize', update)
            root.style.removeProperty('--site-header-h')
            root.style.removeProperty('--site-header-offset')
        }
    }, [isHidden, recolhido])

    const handleOpenSearch = () => {
        openSearch()
        window.dispatchEvent(new Event('quick-search:open'))
    }

    const isActive = (href: string) => rotaPertenceAoItem(pathname, href, categoriaBlog)

    // Abas do celular: quatro seções fixas que cabem na tela, sem rolagem lateral, e o botão Menu com o site todo.
    // Medido em 2026-11-15: com cinco pílulas roláveis, a quinta (Notícias) ficava fora da tela e teve 1 toque em 28 dias.
    // O início não ocupa aba: o logo já leva a ele.
    const ehInicio = (href: string) => href === '/' || href === homeHref
    const ehProducoes = (href: string) => /\/productions\/?$/.test(href)
    const abas = contentLinks.filter(link => !ehInicio(link.href)).slice(0, 4)
        .map(link => ({ ...link, label: ehProducoes(link.href) ? t('nav.tabProductions') : link.label }))
    // Página atual fora das abas (Guias, Calendário…): o botão Menu fica marcado, para o leitor ver onde está.
    const foraDasAbas = !ehInicio(pathname ?? '/') && !abas.some(link => isActive(link.href)) && contentLinks.some(link => !ehInicio(link.href) && isActive(link.href))

    return (
        <>
            {/* Centralizado por margem, nunca por translate: `translate` é uma propriedade só, e enquanto o
                --site-header-offset não existia (antes do JS) ela ficava inválida, a barra nascia meia tela à
                direita e deslizava para o lugar a cada abertura de página. */}
            <nav
                data-bloco="menu"
                ref={navRef}
                className={`fixed inset-x-0 z-320 mx-auto w-full max-w-[1440px] bg-background transition-[transform,translate,box-shadow] duration-200 motion-reduce:transition-none lg:translate-y-(--site-header-offset,0px) ${isScrolled ? 'shadow-[0_1px_0_var(--color-border)]' : ''} ${isHidden ? 'max-lg:-translate-y-full' : ''}`}
            >
                {/* ── Mobile: logo, busca como campo e conta; abaixo, abas em pílulas e "Mais" ── */}
                <div className="lg:hidden">
                    <div className="flex h-14 items-center gap-2 pl-4 pr-2">
                        <Link href={homeHref} className="flex shrink-0 items-center gap-1.5 text-foreground" aria-label={t('nav.home', { site: SITE_NAME })}>
                            <BrandMark size={30} />
                            <span className="text-[19px] font-black tracking-[-0.035em]">{SITE_NAME}<BrandDot /></span>
                        </Link>
                        <button
                            type="button"
                            onClick={handleOpenSearch}
                            className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-border-strong bg-surface px-3.5 text-left text-[14px] text-muted transition-colors hover:border-foreground"
                            aria-label={t('nav.search')}
                        >
                            <Search className="h-4 w-4 shrink-0" />
                            <span className="min-w-0 flex-1 truncate">{t('nav.searchShort')}</span>
                        </button>
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center"><UserMenu /></div>
                    </div>

                    <nav aria-label={t('nav.mainNav')} className="grid h-11 grid-cols-5 border-b border-border">
                        {abas.map(({ label, href }) => (
                            <Link
                                key={href}
                                href={href}
                                aria-current={isActive(href) ? 'page' : undefined}
                                className={`flex min-w-0 items-center justify-center border-b-2 px-0.5 text-[12px] tracking-[-0.01em] transition-colors min-[360px]:text-[13px] ${isActive(href) ? 'border-accent-a11y font-extrabold text-accent-a11y' : 'border-transparent font-semibold text-foreground hover:text-accent'}`}
                            >
                                <span className="truncate">{label}</span>
                            </Link>
                        ))}
                        <MobileMais links={contentLinks.filter(link => !ehInicio(link.href))} destacado={foraDasAbas} />
                    </nav>
                </div>

                {/* ── Desktop ── */}
                <div className="hidden lg:block">
                    <div ref={topoDesktopRef} aria-hidden={recolhido || undefined} inert={recolhido || undefined}>
                    {/* Faixa de data */}
                    <div className="navbar-dark-strip flex h-8 items-center justify-between border-b border-border px-10 font-mono text-[12px] lowercase tracking-[0.02em]">
                        <span className="text-white/80">{editionDate}</span>
                        <SeletorIdioma tom="escuro" className="shrink-0" />
                    </div>

                    {/* Logo + botões */}
                    <div className="flex h-[88px] items-end justify-between border-b-2 border-foreground px-10 pb-4">
                        <AnimatedLogoLink subtitles={logoSubtitles} homeHref={homeHref} />
                        <div className="flex items-center gap-2 pb-2">
                            <button
                                type="button"
                                className="flex h-9 min-w-[300px] items-center gap-2 border border-border bg-background px-3 text-left text-[12px] font-semibold text-muted transition-colors hover:border-foreground hover:text-foreground"
                                onClick={handleOpenSearch}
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
                                    aria-current={isActive('/loja') ? 'page' : undefined}
                                    className={`flex h-9 items-center gap-2 border px-3 text-[12px] font-black uppercase tracking-[0.06em] transition-colors ${
                                        isActive('/loja')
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

                    </div>

                    {/* Nav links desktop */}
                    <div className="navbar-dark-strip flex h-12 items-center border-b-2 border-foreground px-6 xl:px-10">
                        <div className="flex h-full flex-1 items-center gap-3.5 overflow-x-auto xl:gap-8">
                            {linksEsquerda.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    aria-current={isActive(link.href) ? 'page' : undefined}
                                    className={`nav-link-underline flex h-full shrink-0 items-center text-[15px] font-bold tracking-[-0.02em] transition-colors ${isActive(link.href) ? 'is-active nav-link-active' : 'is-inactive nav-link-inactive'}`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                        {/* Calendário e Quiz ficam à direita da barra, como no mockup */}
                        <div className="ml-4 flex h-full shrink-0 items-center gap-3.5 xl:gap-8">
                            {linksDireita.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    aria-current={isActive(link.href) ? 'page' : undefined}
                                    className={`nav-link-underline flex h-full shrink-0 items-center text-[15px] font-bold tracking-[-0.02em] transition-colors ${isActive(link.href) ? 'is-active nav-link-active' : 'is-inactive nav-link-inactive'}`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                <QuickSearchMount />
            </nav>

            {/* Spacer para compensar o nav fixed */}
            <div aria-hidden="true" className="navbar-spacer" />
        </>
    )
}

export default NavBar
