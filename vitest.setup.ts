// Administrador ficticio para os testes da barra de edicao (identidade.mjs).
process.env.NEXT_PUBLIC_ADMIN_EMAILS ??= 'admin@example.com'
import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

// RTL não limpa o DOM entre testes automaticamente no Vitest (só faz isso
// nativamente com Jest) — sem isso, cada `render()` de um novo teste some com
// os elementos do teste anterior ainda no DOM, causando "multiple elements
// found" em queries que deveriam achar só um. Guard por `document` pra não
// quebrar os testes .test.ts em ambiente 'node' (sem DOM).
if (typeof document !== 'undefined') {
    afterEach(() => cleanup())

    // jsdom não troca de página nem rola a janela: só imprime "Not implemented",
    // ruído que esconde aviso de verdade. O ouvinte fica em `window`, o último a
    // receber o clique, então o componente testado já tratou o evento. Âncora da
    // própria página (#secao) o jsdom implementa e passa direto.
    window.addEventListener('click', evento => {
        const link = (evento.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
        if (link && link.href.split('#')[0] !== document.URL.split('#')[0]) evento.preventDefault()
    })
    window.scrollTo = () => {}
}

// jsdom não implementa ResizeObserver — polyfill mínimo pra componentes que
// observam resize de elementos (ex: BlogSuggestedNext espelhando a largura do placeholder).
if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
    }
}

// next-intl fora do Next: componentes com `useTranslations` renderizam em
// português, que é o idioma padrão e a fonte das mensagens. Testes que precisem
// de outro idioma sobrescrevem este mock no próprio arquivo.
vi.mock('next-intl', async () => {
    const actual = await vi.importActual<typeof import('next-intl')>('next-intl')
    const { createTranslator } = actual
    const { PT_MESSAGES: messages } = await import('@/lib/i18n/messages')
    return {
        ...actual,
        useLocale: () => 'pt',
        useTranslations: (namespace?: string) =>
            createTranslator({ locale: 'pt', messages, namespace: namespace as never }),
        NextIntlClientProvider: ({ children }: { children: React.ReactNode }) => children,
    }
})

// O indicador de toque usa `useLinkStatus`, que só existe dentro do `<Link>` real
// do Next. Muitos testes trocam `next/link` por uma âncora simples; sem isto
// todos quebrariam por um export ausente. O indicador tem teste próprio.
vi.mock('@/components/navegacao/IndicadorDeToque', () => ({ IndicadorDeToque: () => null }))
