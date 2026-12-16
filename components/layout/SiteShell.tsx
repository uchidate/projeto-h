import { storageKey } from '@/lib/constants/identidade.mjs'
import { urlPublica } from '@/lib/i18n/url-publica'
import { htmlLang } from '@/lib/i18n/format'
import type { Locale } from '@/lib/i18n/config'
import { NextIntlClientProvider } from 'next-intl'
import { loadMessages } from '@/lib/i18n/messages'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'
import { localizedFooterColumns, localizedNavigation } from '@/lib/i18n/navigation'
import { href } from '@/lib/i18n/routes'
import { getMapaDeGuias } from '@/lib/guias/i18n'
import { Outfit, Inter, Sora, Playfair_Display } from 'next/font/google'
import '@/styles/globals.css'
import { SITE_URL, SITE_NAME, UMAMI, CLARITY } from '@/lib/constants/site'
import NavBar from '@/components/NavBar'
import Footer from '@/components/ui/Footer'
import { JsonLd } from '@/components/seo/JsonLd'
import { CookieBanner } from '@/components/consent/CookieBanner'
import { NavegacaoDeListagem } from '@/components/layout/NavegacaoDeListagem'
import { RolagemAoTopo } from '@/components/layout/RolagemAoTopo'
import { RastroDeNavegacao } from '@/components/navegacao/RastroDeNavegacao'
import { AlturaDaAncora } from '@/components/layout/AlturaDaAncora'
import { BarraDeNavegacao } from '@/components/navegacao/BarraDeNavegacao'
import { RastreioDeRecirculacao } from '@/components/analytics/RastreioDeRecirculacao'
import { SinalDeHumano } from '@/components/analytics/SinalDeHumano'
import { SinalDeRobo } from '@/components/analytics/SinalDeRobo'
import { AdSenseLoader } from '@/components/ui/AdSenseLoader'
import { AdStickyBottom } from '@/components/ui/AdStickyBottom'
import { ADSENSE } from '@/lib/config/ads'
import { AdsProvider } from '@/components/providers/AdsProvider'
import { SessionProvider } from '@/components/providers/SessionProvider'
import { WpAdminBar } from '@/components/ui/WpAdminBar'
import { WpEditProvider } from '@/components/ui/WpEditContext'
import { getMonetizationSettings } from '@/lib/wordpress/monetization'
import { getSiteSettings } from '@/lib/wordpress/site-settings'
import { UmamiScript } from '@/components/analytics/UmamiScript'
import { GoogleTagScript } from '@/components/analytics/GoogleTagScript'
import { ClarityScript } from '@/components/analytics/ClarityScript'
import { RastreioDeExperiencia } from '@/components/analytics/RastreioDeExperiencia'
import { RastreioDeAnuncios } from '@/components/analytics/RastreioDeAnuncios'

/** O rodapé traduzido listava todos os guias (100+ links, contra ~16 no português); fica só uma amostra e o resto está em Explorar > Guias. */
const GUIAS_NO_RODAPE = 6

// Acima da dobra só aparecem Inter (corpo) e Playfair (título do hero). Outfit e
// Sora são usadas mais abaixo, então saem do preload: em rede móvel simulada as
// quatro famílias somavam 140 KB disputando banda com a imagem do LCP no mesmo
// instante. Com display:swap o texto já aparece na fonte de sistema e troca
// quando a família chega.
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit', display: 'swap', preload: false })
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const sora = Sora({
    subsets: ['latin'],
    variable: '--font-sora',
    display: 'swap',
    preload: false,
    weight: ['400', '600', '700'],
})
const playfair = Playfair_Display({
    subsets: ['latin'],
    variable: '--font-playfair',
    display: 'swap',
    weight: ['400', '500', '700', '900'],
})

/**
 * Casco comum a todos os idiomas: <html>, head, providers, navegação, rodapé,
 * consentimento, analytics e anúncios. O layout de `app/[locale]` é o único
 * root layout e só repassa o idioma — ver D2 em docs/I18N-ARQUITETURA.md.
 */
// Âncora própria desligada em 2026-11-18: a âncora automática do Google (ligada no painel do AdSense)
// já aparece em ~65% das páginas e, em 6 de 7 vezes que a nossa aparecia, as duas ficavam juntas no
// rodapé (page_ads, 54 páginas). Fica uma âncora só, a do Google, que tem botão de fechar.
const STICKY_LIGADO = false

export async function SiteShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
    const [monetization, siteSettings, messages, guias] = await Promise.all([
        getMonetizationSettings(),
        getSiteSettings(),
        loadMessages(locale),
        locale === DEFAULT_LOCALE ? null : getMapaDeGuias(),
    ])
    const fontVars = [outfit.variable, inter.variable, sora.variable, playfair.variable].join(' ')
    // O menu do WordPress é só português e aponta para rotas sem versão
    // traduzida. Fora do português, menu e rodapé listam apenas o que existe
    // no idioma — ver lib/i18n/navigation.ts.
    const navLabels = {
        home: messages.entity.breadcrumb.home,
        blog: messages.entity.breadcrumb.blog,
        productions: messages.entity.breadcrumb.productions,
        artists: messages.entity.breadcrumb.artists,
        groups: messages.entity.breadcrumb.groups,
        guides: messages.entity.breadcrumb.guides,
        foods: messages.entity.breadcrumb.foods,
        quiz: messages.entity.breadcrumb.quiz,
        calendar: messages.entity.breadcrumb.calendar,
        culture: messages.entity.breadcrumb.culture,
        fandoms: messages.entity.breadcrumb.fandoms,
    }
    const navigation = locale === DEFAULT_LOCALE ? siteSettings.navigation : localizedNavigation(locale, navLabels)
    // Assinatura, subtítulos do logo e rodapé legal vinham do WordPress, sempre
    // em português — apareciam inteiros nas páginas /en (visto em 2026-09-16).
    const layout = messages.entity.layout
    const isDefaultLocale = locale === DEFAULT_LOCALE
    const tagline = isDefaultLocale ? siteSettings.tagline : layout.tagline
    const logoSubtitles = isDefaultLocale ? siteSettings.logoSubtitles : layout.logoSubtitles
    const footerLabels = {
        rights: layout.rights,
        privacy: layout.privacy,
        terms: layout.terms,
        home: layout.home.replace('{site}', SITE_NAME),
        nav: layout.footerNav,
        // Só no português: a lista aponta para fichas em PT.
        mostSearched: isDefaultLocale ? 'Mais buscados' : undefined,
        homeHref: isDefaultLocale ? '/' : `/${locale}`,
        privacyHref: href('privacy', undefined, locale),
        termsHref: href('terms', undefined, locale),
    }
    // A loja só existe em português; entra no fim da primeira coluna (Catálogo) se o WordPress ainda não a listar.
    const comLoja = siteSettings.footerColumns.map((col, i) =>
        i === 0 && !col.links.some(link => link.href.startsWith('/loja'))
            ? { ...col, links: [...col.links, { label: 'Loja', href: '/loja' }] }
            : col)
    const footerColumns = locale === DEFAULT_LOCALE
        ? comLoja
        : localizedFooterColumns(locale, messages.entity.footer, navLabels,
            (guias?.traduzidos(locale) ?? []).slice(0, GUIAS_NO_RODAPE).flatMap(slugPt => {
                const hub = guias!.hubs.find(h => h.slug === slugPt)
                const g = hub && guias!.localizar(hub, locale)
                return g ? [{ label: g.shortTitle, href: href('guide', { slug: guias!.slugPublico(slugPt, locale)! }, locale) }] : []
            }))

    return (
        <html lang={htmlLang(locale)} suppressHydrationWarning>
            {/* eslint-disable-next-line @next/next/no-head-element -- root layout do App Router; a regra mira pages/ e não reconhece layout fora de app/ */}
            <head>
                {/*
                  * Script de tema inline — roda ANTES da hidratação React.
                  * Evita o flash de tema errado (FOIT) sem bloquear LCP.
                  */}
                <script
                    dangerouslySetInnerHTML={{
                        __html: `(function(){try{var t=sessionStorage.getItem('${storageKey('theme_choice')}');document.documentElement.classList.toggle('dark',t==='dark')}catch(e){}})()`,
                    }}
                />

                {/*
                  * Consent Mode v2 — precisa rodar ANTES de qualquer script do
                  * Google (gtag e adsbygoogle), por isso é inline aqui no head.
                  * Tudo começa negado: GA4 e AdSense carregam, mas sem cookie
                  * nem dado pessoal enquanto o usuário não decidir — anúncios
                  * seguem servindo, só que não personalizados. A decisão salva
                  * é reaplicada na mesma tacada, para quem já respondeu não ver
                  * o site regredir a não-personalizado a cada visita.
                  * No EEE/Reino Unido o CMP certificado do Google sobrepõe
                  * estes defaults via TCF; ver lib/consent.ts.
                  */}
                <script
                    dangerouslySetInnerHTML={{
                        __html: `(function(){window.dataLayer=window.dataLayer||[];function g(){dataLayer.push(arguments)}window.gtag=window.gtag||g;g('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});g('set','ads_data_redaction',true);g('set','url_passthrough',true);try{var c=JSON.parse(localStorage.getItem('hh-consent-v1')||'null');if(c&&(c.decision==='granted'||c.decision==='denied')){g('consent','update',{ad_storage:c.decision,ad_user_data:c.decision,ad_personalization:c.decision,analytics_storage:c.decision})}}catch(e){}})()`,
                    }}
                />

                {/*
                  * Preconnect aos domínios do AdSense — a 1ª requisição de
                  * anúncio pagava DNS+TCP+TLS de cada um destes na hora; com
                  * o handshake feito em paralelo ao carregamento da página, o
                  * primeiro anúncio pinta ~300-800ms mais cedo (mobile 4G é
                  * onde mais aparece). Só quando ads estão habilitados.
                  */}
                {monetization.enabled && (
                    <>
                        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
                        <link rel="preconnect" href="https://googleads.g.doubleclick.net" crossOrigin="anonymous" />
                        <link rel="preconnect" href="https://tpc.googlesyndication.com" crossOrigin="anonymous" />
                        <link rel="dns-prefetch" href="https://ep1.adtrafficquality.google" />
                    </>
                )}
            </head>
            <body className={`${fontVars} font-sans antialiased bg-background text-foreground`}>
              {/* Só o namespace `client` vai ao navegador: o resto é traduzido no servidor. */}
              <NextIntlClientProvider locale={locale} messages={{ client: messages.client }} timeZone="America/Sao_Paulo">
              <SessionProvider>
                <WpEditProvider>
                <WpAdminBar />
              <AdsProvider settings={monetization}>
                {/* Primeiro item focável: quem navega por teclado pula o cabeçalho e os menus (WCAG 2.4.1). */}
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[1000] focus:bg-foreground focus:px-4 focus:py-3 focus:text-[14px] focus:font-bold focus:text-background"
                >
                    {messages.client.nav.skipToContent}
                </a>
                {/* Schema.org WebSite — sinaliza ao Google a estrutura do site */}
                <JsonLd
                    data={{
                        '@context': 'https://schema.org',
                        '@type': 'WebSite',
                        name: SITE_NAME,
                        url: SITE_URL,
                        inLanguage: htmlLang(locale),
                        potentialAction: {
                            '@type': 'SearchAction',
                            target: {
                                '@type': 'EntryPoint',
                                urlTemplate: urlPublica('/search?q={search_term_string}'),
                            },
                            'query-input': 'required name=search_term_string',
                        },
                    }}
                />

                {/*
                  * site-canvas: wrapper que contém overflow horizontal sem afetar
                  * elementos position:fixed (NavBar, AdSense vignette) — eles escapam
                  * naturalmente do overflow de um <div> e continuam ancorados ao viewport.
                  * NÃO usar transform/filter aqui pois isso criaria containing block para fixed.
                  */}
                <div className="overflow-x-clip">
                    {/* Cabeçalho — nav + ticker */}
                    <header>
                        <NavBar
                            navLinks={navigation}
                            logoSubtitles={logoSubtitles}
                        />
                    </header>

                    {/* Conteúdo principal — tag <main> essencial para acessibilidade e AdSense crawl.
                        max-w-[1440px] é a MESMA moldura da NavBar (que se centra sozinha por ser
                        fixed): sem isto, qualquer fundo full-bleed dentro da página (hero de ficha,
                        header de variante C) vira filho de bloco sem largura própria e herda 100%
                        do viewport real, vazando pra fora da moldura em monitores largos — o
                        overflow-x-clip do site-canvas escondia a barra de rolagem, não o vazamento. */}
                    <main id="main-content" tabIndex={-1} className="mx-auto max-w-[1440px]">
                        {children}
                    </main>

                    {/* Rodapé — mesma moldura do <main>, ver comentário acima. */}
                    <footer className="mx-auto max-w-[1440px]">
                        <Footer columns={footerColumns} tagline={tagline} labels={footerLabels} mostSearched={isDefaultLocale ? siteSettings.maisBuscados : []} />
                    </footer>
                </div>

                {/* LGPD / GDPR — ver lib/consent.ts */}
                <CookieBanner />
                <NavegacaoDeListagem />
                <RolagemAoTopo />
                <RastroDeNavegacao />
                <AlturaDaAncora />
                <BarraDeNavegacao />
                <RastreioDeRecirculacao />
            <SinalDeHumano />
            <SinalDeRobo />
                <RastreioDeExperiencia />
                <RastreioDeAnuncios />

                {/*
                  * Umami — analytics proprio, sem cookies e sem dados pessoais.
                  *
                  * Fora do banner de consentimento de proposito: diferente do
                  * Google, o Umami nao grava cookie nem identifica visitante, e
                  * `data-do-not-track` faz o script se calar sozinho para quem
                  * sinaliza DNT no navegador.
                  *
                  * lazyOnload pelo mesmo motivo do GA: analytics nao disputa a
                  * hidratacao. O script tem ~2KB e dispara apos o load, entao a
                  * contagem de pageview continua correta.
                  *
                  * Nao carrega em /entrar e /cadastro — 45% dos pageviews eram
                  * robo nessas duas telas. Ver o componente.
                  */}
                {UMAMI.src && UMAMI.websiteId && (
                    <UmamiScript
                        src={UMAMI.src}
                        websiteId={UMAMI.websiteId}
                        hostUrl={UMAMI.hostUrl}
                        domains={UMAMI.domains}
                    />
                )}

                {/* Microsoft Clarity — só com aceite explícito no banner e fora de
                    /entrar e /cadastro. Ver o componente. */}
                {CLARITY.projectId && <ClarityScript projectId={CLARITY.projectId} />}

                {/* Google Tag — ID gerenciado pelo Site Kit no WordPress */}
                {/* Carrega só para quem o GA consegue medir — 174 KB que iam
                    para todo visitante, com ~95% sem consentimento. Ver o
                    componente. */}
                {siteSettings.googleTag && <GoogleTagScript id={siteSettings.googleTag} />}

                {/*
                  * AdSense — carregado após interação do usuário (afterInteractive).
                  * Estratégia: Auto Ads ativo no painel AdSense + slots manuais estratégicos.
                  * Não usamos Auto Ads via código aqui pois o painel controla melhor.
                  */}
                <AdSenseLoader />

                {/* Ad sticky mobile — aparece após load + 2,5s, com botão fechar */}
                {/* Religado em 2026-11-16 por decisão do dono: fica ligado mesmo disputando a tela com o banner de
                consentimento (motivo do desligamento em 2026-09-26). O banner fica por cima (z-index máximo). */}
                {STICKY_LIGADO && ADSENSE.slots.sticky && <AdStickyBottom slot={ADSENSE.slots.sticky} />}

              </AdsProvider>
                </WpEditProvider>
              </SessionProvider>
              </NextIntlClientProvider>
            </body>
        </html>
    )
}
