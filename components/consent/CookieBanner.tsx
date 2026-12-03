'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { alturaDaAncora } from '@/lib/ancora-google'
import { useLocale, useTranslations } from 'next-intl'
import type { Locale } from '@/lib/i18n/config'
import { href } from '@/lib/i18n/routes'
import {
    getBannerState,
    getServerBannerState,
    saveConsent,
    subscribeBanner,
    type ConsentDecision,
} from '@/lib/consent'
import { trackConsentBannerExibido, trackConsentDecidido } from '@/lib/analytics'

export function CookieBanner() {
    const t = useTranslations('client.cookies')
    const locale = useLocale() as Locale
    // Decisão salva e chegada do CMP do Google são estado externo ao React;
    // o componente só lê o snapshot. Ver lib/consent.ts.
    const estado = useSyncExternalStore(subscribeBanner, getBannerState, getServerBannerState)

    const decidir = useCallback((decision: ConsentDecision) => {
        // Antes de salvar: salvar dispara re-render que desmonta o banner, e o
        // evento poderia se perder no meio.
        trackConsentDecidido({ decision, origem: 'banner' })
        saveConsent(decision)
    }, [])

    const visible = estado === 'perguntar'

    // Uma vez por montagem, nao por render. Sem o ref, qualquer re-render
    // enquanto o banner esta aberto inflaria o denominador e a taxa de aceite
    // sairia menor do que e.
    const jaRegistrado = useRef(false)
    useEffect(() => {
        if (!visible || jaRegistrado.current) return
        jaRegistrado.current = true
        trackConsentBannerExibido()
    }, [visible])

    // O banner fica acima da âncora do Google (pedido do dono, 2026-12-03): ela chega a qualquer momento,
    // muda de altura e pode ser fechada, então a altura é conferida enquanto o banner está aberto.
    const [ancora, setAncora] = useState(0)
    useEffect(() => {
        if (!visible) return
        const medir = () => setAncora(alturaDaAncora(document, window.innerHeight))
        medir()
        const relogio = window.setInterval(medir, 300)
        return () => window.clearInterval(relogio)
    }, [visible])

    // Marca o <html> enquanto o banner está aberto: o CSS em styles/globals.css
    // esconde a vinheta (tela cheia) até a decisão — ver [data-consent-pendente].
    useEffect(() => {
        if (!visible) return
        document.documentElement.setAttribute('data-consent-pendente', '')
        return () => document.documentElement.removeAttribute('data-consent-pendente')
    }, [visible])

    if (!visible) return null

    // Banner em destaque, por decisão de produto (2026-09-13): o banner discreto
    // no rodapé era ignorado, e sem decisão o visitante fica no padrão negado —
    // sem medição de audiência e só com anúncio não personalizado.
    //
    // O limite legal que este desenho respeita: pela LGPD o consentimento tem de
    // ser LIVRE. Então o incômodo vem do fundo escurecido e do tamanho, nunca de
    // dificultar a recusa. Os dois botões têm o MESMO tamanho e o mesmo peso de
    // clique; Aceitar só se distingue pela cor. Esconder ou encolher o Recusar
    // seria padrão enganoso — o tipo de coisa que a ANPD e o próprio Google
    // penalizam.
    //
    // Cuidado de performance: o banner aparece depois da hidratação, e um bloco
    // de texto grande o bastante vira candidato a LCP e piora a métrica. Por isso
    // o texto fica em blocos menores que a imagem principal, e o fundo escuro
    // não tem conteúdo (não conta como LCP).
    //
    // Camada z-450: acima de tudo que aparece SOZINHO na tela — o anúncio fixo
    // do rodapé (.ad-sticky-bottom, z 200) cobria os dois botões no celular, e
    // um banner cujos botões ninguém toca é pior que o antigo; também o player de
    // MV (260), o compartilhar texto (300) e a NavBar (320). E abaixo do que a
    // pessoa abre DE PROPÓSITO: busca e denúncia (500), menu do usuário (600),
    // menu mobile (9999).
    //
    // z-[2147483647] no wrapper externo (não no z-450 interno): o anúncio de
    // âncora dos Anúncios automáticos do Google é injetado pelo próprio script
    // do Google direto no <body>, fora da nossa árvore, com z-index no teto de
    // 32 bits — nenhum valor da escala interna do site (max 9999) chega perto.
    // No desktop ele aparecia por cima do banner. Ver AdSenseLoader.tsx: o
    // script já tenta esperar a decisão, mas a janela de detecção do CMP (até
    // 4 s) roda ANTES dessa decisão existir, e o anúncio pode carregar nesse
    // meio-tempo — por isso a defesa tem de estar aqui, na camada, não só no
    // atraso do script.
    return (
        <div className="relative z-2147483647">
            {/* No celular o fundo não escurece: o conteúdo continua visível atrás da folha inferior. A partir de sm o escurecimento fica como estava. */}
            <div aria-hidden="true" className="fixed inset-0 z-450 hidden bg-black/55 backdrop-blur-[2px] sm:block" />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="consentimento-titulo"
                aria-describedby="consentimento-texto"
                style={{ '--ancora-h': `${ancora}px` } as CSSProperties}
                className="fixed inset-x-0 bottom-(--ancora-h) z-450 p-2 sm:bottom-[calc(1.5rem+var(--ancora-h))] sm:p-0"
            >
                <div className="mx-auto max-w-xl rounded-2xl border border-border bg-surface p-3.5 shadow-2xl sm:p-7">
                    <p id="consentimento-titulo" className="text-[17px] sm:text-[20px] font-black leading-tight tracking-[-0.01em] text-foreground">
                        {t('titulo')}
                    </p>
                    <p id="consentimento-texto" className="mt-1.5 text-[13px] leading-snug text-muted sm:mt-2 sm:text-[15px] sm:leading-relaxed">
                        {t.rich('texto', { link: c => <a href={href('privacy', undefined, locale)} className="text-accent underline">{c}</a> })}
                    </p>
                    <div className="mt-3.5 grid grid-cols-2 gap-3 sm:mt-5">
                        <button
                            onClick={() => decidir('denied')}
                            className="w-full rounded-full border-2 border-border px-4 py-3 text-[15px] font-bold text-foreground transition-colors hover:bg-background"
                        >
                            {t('recusar')}
                        </button>
                        <button
                            onClick={() => decidir('granted')}
                            className="w-full rounded-full border-2 border-transparent bg-(--color-fg) px-4 py-3 text-[15px] font-bold text-(--color-bg) transition-colors hover:bg-(--color-accent) hover:text-white"
                        >
                            {t('aceitar')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
