'use client'
/* eslint-disable react-hooks/set-state-in-effect -- idioma do navegador e dispensa só existem no cliente; ler no render quebraria a hidratação */

import { useEffect, useState } from 'react'

import type { LanguageLink } from '@/lib/i18n/language-links'

export type { LanguageLink }

const DISMISS_KEY = 'hh-language-notice-dismissed'

function Globo() {
    return (
        <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.4 4 5.5 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.5-4-9s1.4-6.6 4-9z" />
        </svg>
    )
}

/**
 * Versões da página em outros idiomas — D1 em docs/I18N-ARQUITETURA.md.
 *
 * Nunca redireciona: o Googlebot rastreia sem Accept-Language e redirecionar
 * esconderia versões. Dois papéis, nenhum deles no topo da página:
 *
 * - Links no fim da ficha (HTML do servidor, para o Google descobrir as versões). Trocar de idioma de
 *   verdade é o seletor do cabeçalho/Menu; aqui é só o rodapé discreto "Também em…".
 * - Convite, quando o navegador prefere um idioma disponível: um aviso flutuante no canto, escrito no
 *   idioma de destino, dispensável e lembrado no aparelho. Flutuante e não em linha: ele entra depois da
 *   hidratação e, em linha, empurrava o conteúdo.
 */
export function LanguageSwitcher({ availableIn, dismissLabel, links }: {
    availableIn: string
    dismissLabel: string
    links: LanguageLink[]
}) {
    const [preferred, setPreferred] = useState<LanguageLink | null>(null)

    useEffect(() => {
        try {
            if (localStorage.getItem(DISMISS_KEY)) return
        } catch {
            // Armazenamento bloqueado: mostra o convite, só não lembra a dispensa.
        }
        const languages = navigator.languages?.length ? navigator.languages : [navigator.language]
        const match = languages
            .map((lang) => lang.toLowerCase().split('-')[0])
            .map((base) => links.find((link) => link.locale === base))
            .find(Boolean)
        if (match) setPreferred(match)
    }, [links])

    if (links.length === 0) return null

    const dismiss = () => {
        setPreferred(null)
        try { localStorage.setItem(DISMISS_KEY, '1') } catch { /* sem armazenamento */ }
    }

    return (
        <>
            {preferred && (
                <div lang={preferred.htmlLang} role="note"
                    className="fixed inset-x-2 bottom-[calc(var(--ancora-h,0px)+8px)] z-200 mx-auto flex max-w-md items-center gap-3 border border-accent/40 bg-surface px-3 py-2 text-[13px] shadow-[0_12px_40px_rgb(0_0_0/0.28)]">
                    <span className="min-w-0 flex-1 text-foreground">{preferred.prompt}</span>
                    <a href={preferred.href} hrefLang={preferred.htmlLang} className="inline-flex shrink-0 items-center gap-1.5 bg-accent px-2.5 py-1 font-bold text-[#0d0b0f] hover:opacity-90">
                        <Globo />{preferred.open} →
                    </a>
                    <button type="button" onClick={dismiss} className="shrink-0 font-mono text-[11px] text-muted hover:text-foreground">
                        {dismissLabel}
                    </button>
                </div>
            )}
            <div className="page-wrap">
                <nav aria-label={availableIn} className="flex flex-wrap items-center justify-center gap-x-1 border-t border-border/40 py-5 text-[12px]">
                    <span className="mr-1 inline-flex items-center gap-1.5 text-muted"><Globo />{availableIn}</span>
                    {links.map((link, i) => (
                        <span key={link.locale} className="inline-flex items-center">
                            {i > 0 && <span aria-hidden className="px-1 text-muted">·</span>}
                            <a href={link.href} hrefLang={link.htmlLang} lang={link.htmlLang}
                                className="inline-flex min-h-6 items-center font-bold text-accent-a11y underline-offset-2 hover:underline">
                                {link.name}
                            </a>
                        </span>
                    ))}
                </nav>
            </div>
        </>
    )
}
