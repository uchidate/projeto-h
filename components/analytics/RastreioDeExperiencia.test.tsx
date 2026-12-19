// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'

const { trackTempoEngajado, trackFichaSecoes, rota } = vi.hoisted(() => ({ trackTempoEngajado: vi.fn(), trackFichaSecoes: vi.fn(), rota: { atual: '/blog/um-post' } }))
vi.mock('@/lib/analytics', () => ({ trackTempoEngajado, trackWebVital: vi.fn(), trackInpDetalhe: vi.fn(), trackFichaSecoes }))
vi.mock('next/web-vitals', () => ({ useReportWebVitals: () => {} }))
vi.mock('next/navigation', () => ({ usePathname: () => rota.atual }))

import { RastreioDeExperiencia } from './RastreioDeExperiencia'

function definirVisibilidade(estado: 'visible' | 'hidden') {
    Object.defineProperty(document, 'visibilityState', { value: estado, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
}

describe('RastreioDeExperiencia — tempo engajado', () => {
    beforeEach(() => {
        vi.useFakeTimers()
        trackTempoEngajado.mockClear()
        rota.atual = '/blog/um-post'
        Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true })
    })
    afterEach(() => vi.useRealTimers())

    it('envia o tempo visível ao esconder a aba, com o tipo da página', () => {
        render(<RastreioDeExperiencia />)
        vi.advanceTimersByTime(20_000)
        definirVisibilidade('hidden')
        expect(trackTempoEngajado).toHaveBeenCalledOnce()
        expect(trackTempoEngajado).toHaveBeenCalledWith({ segundos: 20, tipoPagina: 'artigo' })
    })

    // Aba esquecida aberta não é atenção.
    it('não conta o tempo com a aba escondida', () => {
        const { unmount } = render(<RastreioDeExperiencia />)
        vi.advanceTimersByTime(10_000)
        definirVisibilidade('hidden')
        trackTempoEngajado.mockClear()
        vi.advanceTimersByTime(600_000)
        unmount()
        expect(trackTempoEngajado).not.toHaveBeenCalled()
    })

    it('ignora passagem rápida demais para ser atenção', () => {
        const { unmount } = render(<RastreioDeExperiencia />)
        vi.advanceTimersByTime(1_000)
        unmount()
        expect(trackTempoEngajado).not.toHaveBeenCalled()
    })
})

describe('RastreioDeExperiencia — seções da ficha', () => {
    let aoObservar: (entradas: Array<{ target: Element; isIntersecting: boolean }>) => void
    beforeEach(() => {
        trackFichaSecoes.mockClear()
        Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true })
        document.body.innerHTML = '<main><section id="visao"></section><section id="musica"></section></main>'
        class FalsoObservador {
            constructor(cb: typeof aoObservar) { aoObservar = cb }
            observe() {}
            disconnect() {}
        }
        vi.stubGlobal('IntersectionObserver', FalsoObservador)
    })
    afterEach(() => vi.unstubAllGlobals())

    it('em ficha, envia as seções vistas, sem repetir, ao sair', () => {
        rota.atual = '/pt/artists/lisa'
        const { unmount } = render(<RastreioDeExperiencia />)
        const [visao, musica] = Array.from(document.querySelectorAll('section'))
        aoObservar([{ target: visao, isIntersecting: true }, { target: musica, isIntersecting: false }])
        aoObservar([{ target: visao, isIntersecting: true }, { target: musica, isIntersecting: true }])
        unmount()
        expect(trackFichaSecoes).toHaveBeenCalledWith({ secoes: ['visao', 'musica'], tipoPagina: 'ficha-artista' })
    })

    it('fora de ficha não observa nada', () => {
        rota.atual = '/blog/um-post'
        const { unmount } = render(<RastreioDeExperiencia />)
        unmount()
        expect(trackFichaSecoes).not.toHaveBeenCalled()
    })
})
