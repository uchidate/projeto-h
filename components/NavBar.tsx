'use client'

import { rotaPertenceAoItem } from '@/lib/temas'
import { useLocale, useTranslations } from 'next-intl'
import { intlLocale } from '@/lib/i18n/format'
import { dataDaEdicao, horaDeSeul } from '@/lib/i18n/hora-da-edicao'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useQuickSearch } from '@/lib/hooks/useQuickSearch'
import { QuickSearchMount } from '@/components/features/QuickSearchMount'
import { SeletorIdioma } from '@/components/i18n/SeletorIdioma'
import type { SiteLink } from '@/lib/wordpress/site-settings'

import { CabecalhoMobile } from '@/components/layout/nav/CabecalhoMobile'
import { LogoEBotoes } from '@/components/layout/nav/LogoEBotoes'
import { LinksDoDesktop } from '@/components/layout/nav/LinksDoDesktop'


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
    const [horaSeul, setHoraSeul] = useState('')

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
        const tick = () => {
            const agora = new Date()
            setEditionDate(dataDaEdicao(agora, intlLocale(locale as Locale)))
            setHoraSeul(horaDeSeul(agora, intlLocale(locale as Locale)))
        }
        tick()
        const now = new Date()
        const msToNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds()
        const t = setTimeout(() => {
            tick()
            const iv = setInterval(tick, 60_000)
            return () => clearInterval(iv)
        }, msToNextMinute)
        return () => clearTimeout(t)
    }, [locale])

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
            // offsetHeight: a altura de layout, que não muda com transformações.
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
                {/* ── Mobile: logo, busca como ícone e conta; abaixo, abas em pílulas e "Mais" ── */}
                <CabecalhoMobile homeHref={homeHref} abas={abas} linksDoMais={contentLinks.filter(link => !ehInicio(link.href))}
                    foraDasAbas={foraDasAbas} isActive={isActive} onOpenSearch={handleOpenSearch} t={t} />

                {/* ── Desktop ── */}
                <div className="hidden lg:block">
                    <div ref={topoDesktopRef} aria-hidden={recolhido || undefined} inert={recolhido || undefined}>
                    {/* Faixa de data */}
                    <div className="navbar-dark-strip flex h-8 items-center justify-between border-b border-border px-10 font-mono text-[12px] lowercase tracking-[0.02em]">
                        <span className="text-white/80">{editionDate}</span>
                        <div className="flex shrink-0 items-center gap-5">
                            <span className="text-white/60">{horaSeul}</span>
                            <SeletorIdioma tom="escuro" className="shrink-0" />
                        </div>
                    </div>

                    {/* Logo + botões */}
                        <LogoEBotoes logoSubtitles={logoSubtitles} homeHref={homeHref} isDefaultLocale={isDefaultLocale}
                            lojaAtiva={isActive('/loja')} onOpenSearch={handleOpenSearch} t={t} />

                    </div>

                    <LinksDoDesktop linksEsquerda={linksEsquerda} linksDireita={linksDireita} isActive={isActive} />
                </div>

                <QuickSearchMount />
            </nav>

            {/* Spacer para compensar o nav fixed */}
            <div aria-hidden="true" className="navbar-spacer" />
        </>
    )
}

export default NavBar
