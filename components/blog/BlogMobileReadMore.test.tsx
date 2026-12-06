// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { CHAVE_RETOMAR } from '@/lib/artists/retomar'
import { BlogMobileReadMore } from './BlogMobileReadMore'

const mensagens = { client: { leiaMais: { botao: 'Leia mais' } } }

function montar(children: React.ReactNode, slug = 'meu-artigo') {
    return render(
        <NextIntlClientProvider locale="pt" messages={mensagens}>
            <BlogMobileReadMore slug={slug}>{children}</BlogMobileReadMore>
        </NextIntlClientProvider>,
    )
}

const caixa = (c: HTMLElement) => c.querySelector<HTMLElement>('[data-leia-mais]')!

function celular(matches: boolean) {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches, media: q, addEventListener() {}, removeEventListener() {} }))
}

/** jsdom não tem layout: simula a altura total do texto e a posição do anúncio. */
function layout({ total, anuncioAte }: { total: number; anuncioAte?: number }) {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(total)
    vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(function (this: Element) {
        return (this.hasAttribute('data-ad-layout') ? [{}] : []) as unknown as DOMRectList
    })
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
        const bottom = this.hasAttribute('data-ad-layout') ? (anuncioAte ?? 0) : 0
        return { top: 0, bottom, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON() {} } as DOMRect
    })
}

describe('BlogMobileReadMore', () => {
    beforeEach(() => {
        vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} unobserve() {} })
        Element.prototype.scrollIntoView = vi.fn()
        window.sessionStorage.clear()
        celular(true)
    })
    afterEach(() => {
        cleanup()
        vi.restoreAllMocks()
        vi.unstubAllGlobals()
        window.location.hash = ''
    })

    it('corta logo depois do primeiro anúncio e mostra "Leia mais"', () => {
        layout({ total: 3000, anuncioAte: 300 })
        const { container } = montar(<><p>Abertura</p><div data-ad-layout="leaderboard" /><p>Resto</p></>)
        expect(screen.getByRole('button', { name: /leia mais/i })).toBeInTheDocument()
        expect(caixa(container).style.maxHeight).toBe('440px')
    })

    it('sem anúncio no texto, corta numa altura padrão', () => {
        layout({ total: 3000 })
        const { container } = montar(<p>Texto</p>)
        expect(caixa(container).style.maxHeight).toBe('760px')
    })

    it('texto curto, com pouco a esconder, corre inteiro e sem botão', () => {
        layout({ total: 800 })
        const { container } = montar(<p>Texto</p>)
        expect(screen.queryByRole('button', { name: /leia mais/i })).not.toBeInTheDocument()
        expect(caixa(container).style.maxHeight).toBe('')
    })

    it('no desktop o texto corre inteiro', () => {
        celular(false)
        layout({ total: 3000, anuncioAte: 300 })
        const { container } = montar(<div data-ad-layout="leaderboard" />)
        expect(screen.queryByRole('button', { name: /leia mais/i })).not.toBeInTheDocument()
        expect(caixa(container).style.maxHeight).toBe('')
    })

    it('clicar em "Leia mais" abre o texto, tira o botão e não duplica o conteúdo', async () => {
        layout({ total: 3000, anuncioAte: 300 })
        const { container } = montar(<p>Texto único</p>)
        await userEvent.setup().click(screen.getByRole('button', { name: /leia mais/i }))
        expect(screen.queryByRole('button', { name: /leia mais/i })).not.toBeInTheDocument()
        expect(caixa(container).style.maxHeight).toBe('')
        expect(screen.getAllByText('Texto único')).toHaveLength(1)
    })

    it('mantém o texto inteiro no DOM mesmo fechado (corte só visual)', () => {
        layout({ total: 3000, anuncioAte: 300 })
        montar(<><p>Primeiro</p><p>Lá embaixo</p></>)
        expect(screen.getByText('Lá embaixo')).toBeInTheDocument()
    })

    it('um link de âncora para o trecho escondido abre o texto', async () => {
        layout({ total: 3000, anuncioAte: 300 })
        montar(<><a href="#secao">Ir</a><h2 id="secao">Seção escondida</h2></>)
        await userEvent.setup().click(screen.getByRole('link', { name: 'Ir' }))
        expect(screen.queryByRole('button', { name: /leia mais/i })).not.toBeInTheDocument()
        expect(Element.prototype.scrollIntoView).toHaveBeenCalled()
    })

    it('"continuar de onde parou" deste artigo abre o texto', () => {
        window.sessionStorage.setItem(CHAVE_RETOMAR, 'meu-artigo')
        layout({ total: 3000, anuncioAte: 300 })
        montar(<p>Texto</p>)
        expect(screen.queryByRole('button', { name: /leia mais/i })).not.toBeInTheDocument()
    })

    it('"continuar" de outro artigo não abre', () => {
        window.sessionStorage.setItem(CHAVE_RETOMAR, 'outro')
        layout({ total: 3000, anuncioAte: 300 })
        montar(<p>Texto</p>)
        expect(screen.getByRole('button', { name: /leia mais/i })).toBeInTheDocument()
    })
})
