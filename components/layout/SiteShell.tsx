import { storageKey } from '@/lib/constants/identidade.mjs'
import { urlPublica } from '@/lib/i18n/url-publica'
import { htmlLang } from '@/lib/i18n/format'
import type { Locale } from '@/lib/i18n/config'
import { NextIntlClientProvider } from 'next-intl'
import { loadMessages } from '@/lib/i18n/messages'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'
import { getMapaDeGuias } from '@/lib/guias/i18n'
import { Outfit, Inter, Sora, Playfair_Display } from 'next/font/google'
import '@/styles/globals.css'
import { SITE_URL, SITE_NAME } from '@/lib/constants/site'
import NavBar from '@/components/layout/NavBar'
import Footer from '@/components/ui/Footer'
import { JsonLd } from '@/components/seo/JsonLd'
import { AdsProvider } from '@/components/providers/AdsProvider'
import { SessionProvider } from '@/components/providers/SessionProvider'
import { WpAdminBar } from '@/components/ui/WpAdminBar'
import { WpEditProvider } from '@/components/ui/WpEditContext'
import { getMonetizationSettings } from '@/lib/wordpress/monetization'
import { getSiteSettings } from '@/lib/wordpress/site-settings'
import { montarNavegacao } from '@/lib/layout/montarNavegacao'
import { RastreadoresDoSite } from './shell/RastreadoresDoSite'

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
export async function SiteShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
    const [monetization, siteSettings, messages, guias] = await Promise.all([
        getMonetizationSettings(),
        getSiteSettings(),
        loadMessages(locale),
        locale === DEFAULT_LOCALE ? null : getMapaDeGuias(),
    ])
    const fontVars = [outfit.variable, inter.variable, sora.variable, playfair.variable].join(' ')
    const { navigation, tagline, logoSubtitles, footerLabels, footerColumns, isDefaultLocale } = montarNavegacao({ locale, messages, siteSettings, guias })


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
                    className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[1000] focus:bg-foreground focus:px-4 focus:py-3 focus:text-sz-14 focus:font-bold focus:text-background"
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


                <RastreadoresDoSite googleTag={siteSettings.googleTag} />

              </AdsProvider>
                </WpEditProvider>
              </SessionProvider>
              </NextIntlClientProvider>
            </body>
        </html>
    )
}
