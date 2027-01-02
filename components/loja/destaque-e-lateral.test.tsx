// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { StoreProduct } from '@/lib/wordpress/store'

vi.mock('next/image', () => ({
    // eslint-disable-next-line @next/next/no-img-element
    default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}))
vi.mock('@/lib/analytics', () => ({ trackProductClick: vi.fn() }))

import { LojaDestaque } from './LojaDestaque'
import { LojaLateral } from './LojaLateral'

afterEach(cleanup)

function produto(acf: Partial<StoreProduct['acf']> = {}, id = 1, titulo = 'Lightstick'): StoreProduct {
    return { id, title: { rendered: titulo }, acf: { affiliate_url: 'https://shopee.test/p', store: 'shopee', price: 'R$ 80,00', ...acf } } as unknown as StoreProduct
}

describe('LojaDestaque', () => {
    it('não renderiza sem produto nem sem link de afiliado', () => {
        const a = render(<LojaDestaque bloco="b" contexto="c" />)
        expect(a.container).toBeEmptyDOMElement()
        const b = render(<LojaDestaque bloco="b" contexto="c" product={produto({ affiliate_url: undefined })} />)
        expect(b.container).toBeEmptyDOMElement()
    })

    it('compacto: link patrocinado, nome da loja, preço e bloco medido', () => {
        render(<LojaDestaque bloco="ficha-destaque" contexto="ficha:iu" product={produto()} />)
        const link = screen.getByRole('link')
        expect(link).toHaveAttribute('href', 'https://shopee.test/p')
        expect(link.getAttribute('rel')).toContain('sponsored')
        expect(screen.getByText(/Ver na Shopee/)).toBeInTheDocument()
        expect(screen.getByText('R$ 80,00')).toBeInTheDocument()
        const aside = screen.getByRole('complementary')
        expect(aside).toHaveAttribute('data-bloco', 'ficha-destaque')
        expect(aside).toHaveAttribute('data-tam', 'compacto')
    })

    it('título padrão "Da nossa Loja" e título próprio', () => {
        render(<LojaDestaque bloco="b" contexto="c" product={produto()} />)
        expect(screen.getByLabelText('Da nossa Loja')).toBeInTheDocument()
        cleanup()
        render(<LojaDestaque bloco="b" contexto="c" title="Para levar" product={produto()} />)
        expect(screen.getByLabelText('Para levar')).toBeInTheDocument()
    })

    it('grande com desconto: mostra o preço original riscado', () => {
        render(<LojaDestaque bloco="b" contexto="c" tamanho="grande" product={produto({ price: 'R$ 80,00', original_price: 'R$ 100,00' })} />)
        expect(screen.getByText('R$ 100,00')).toHaveClass('line-through')
        expect(screen.getByText(/20%/)).toBeInTheDocument()
    })

    it('loja desconhecida cai em "Ver na loja"', () => {
        render(<LojaDestaque bloco="b" contexto="c" product={produto({ store: 'outra' as never })} />)
        expect(screen.getByText(/Ver na loja/)).toBeInTheDocument()
    })
})

describe('LojaLateral', () => {
    it('sem nenhum item com link não renderiza', () => {
        const { container } = render(<LojaLateral bloco="b" title="Loja" itens={[{ product: produto({ affiliate_url: undefined }), contexto: 'c' }]} />)
        expect(container).toBeEmptyDOMElement()
    })

    it('lista só os itens com link, na ordem, com a loja de cada um', () => {
        render(
            <LojaLateral bloco="lateral" title="Compre" itens={[
                { product: produto({ store: 'amazon' }, 1, 'Primeiro'), contexto: 'c1' },
                { product: produto({ affiliate_url: undefined }, 2, 'Sem link'), contexto: 'c2' },
                { product: produto({ store: 'magalu' }, 3, 'Terceiro'), contexto: 'c3' },
            ]} />,
        )
        expect(screen.getAllByRole('link')).toHaveLength(2)
        expect(screen.getByText('Primeiro')).toBeInTheDocument()
        expect(screen.queryByText('Sem link')).toBeNull()
        expect(screen.getByText(/Amazon/)).toBeInTheDocument()
        expect(screen.getByText(/Magalu/)).toBeInTheDocument()
        expect(screen.getByRole('complementary')).toHaveAttribute('data-bloco', 'lateral')
    })
})
