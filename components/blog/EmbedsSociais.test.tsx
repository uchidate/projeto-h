// @vitest-environment jsdom
import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EmbedsSociais } from './EmbedsSociais'

let aoObservar: ((alvos: Element[]) => void) | null = null

beforeEach(() => {
    class FakeObserver {
        callback: IntersectionObserverCallback
        constructor(cb: IntersectionObserverCallback) { this.callback = cb }
        observe(alvo: Element) {
            aoObservar = (alvos) => this.callback([{ isIntersecting: true, target: alvos[0] ?? alvo } as IntersectionObserverEntry], this as unknown as IntersectionObserver)
        }
        unobserve() {}
        disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', FakeObserver)
})

afterEach(() => {
    vi.unstubAllGlobals()
    aoObservar = null
    document.body.innerHTML = ''
})

function figura(url: string, classe = 'instagram-media') {
    document.body.innerHTML = `<figure class="oc-social"><blockquote class="${classe}"><a href="${url}">post</a></blockquote></figure>`
    return document.querySelector('figure.oc-social') as HTMLElement
}

describe('EmbedsSociais', () => {
    it('Reel do Instagram vira iframe de embed com a altura calculada pelo CSS e esconde a citação', () => {
        const f = figura('https://www.instagram.com/reel/DZKjR2sB8q2/')
        render(<EmbedsSociais />)
        aoObservar?.([f])
        const iframe = f.querySelector('iframe')
        expect(iframe?.getAttribute('src')).toBe('https://www.instagram.com/reel/DZKjR2sB8q2/embed/')
        expect(f.classList.contains('oc-social--reel')).toBe(true)
        expect(f.querySelector('blockquote')?.hasAttribute('hidden')).toBe(true)
    })

    it('não monta o iframe duas vezes', () => {
        const f = figura('https://www.instagram.com/reel/DZKjR2sB8q2/')
        render(<EmbedsSociais />)
        aoObservar?.([f])
        aoObservar?.([f])
        expect(f.querySelectorAll('iframe')).toHaveLength(1)
    })

    it('post comum do Instagram segue pelo script da rede, sem iframe nosso', () => {
        const f = figura('https://www.instagram.com/p/Abc123/')
        render(<EmbedsSociais />)
        aoObservar?.([f])
        expect(f.querySelector('iframe')).toBeNull()
        expect(f.classList.contains('oc-social--reel')).toBe(false)
    })
})
