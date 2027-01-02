// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import type { StoreProduct } from '@/lib/wordpress/store'

const m = vi.hoisted(() => ({ posts: vi.fn(), categorias: vi.fn(), produtos: vi.fn() }))

vi.mock('@/lib/wordpress/posts', () => ({ getPosts: m.posts, getCategories: m.categorias }))
vi.mock('@/lib/wordpress/store', () => ({ getStoreProducts: m.produtos }))
vi.mock('@/lib/wordpress/store-ranking', () => ({ ordenarPrateleira: (lista: unknown[]) => lista }))
vi.mock('@/lib/blog/categoriaLoja', () => ({
    produtosDaCategoria: (lista: StoreProduct[], cats: string[]) => lista.filter(p => cats.includes((p as unknown as { cat: string }).cat)),
}))
vi.mock('@/components/seo/BreadcrumbJsonLd', () => ({ BreadcrumbJsonLd: () => null }))
vi.mock('@/components/blog/BlogGuiaCard', () => ({ BlogGuiaCard: ({ post }: { post: { id: number } }) => <div data-testid="guia">{post.id}</div> }))
vi.mock('@/components/loja/PrateleiraRotativa', () => ({
    PrateleiraRotativa: ({ produtos, descobertas }: { produtos: unknown[]; descobertas: unknown[] }) => <div data-testid="prateleira">{`${produtos.length}+${descobertas.length}`}</div>,
}))
vi.mock('@/components/i18n/LocalizedLink', () => ({
    default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a>,
}))

import Merch, { metadata } from './MerchPagina'
import { ShopRelatedSection } from './ShopRelatedSection'

const prod = (id: number, extra: Record<string, unknown> = {}) => ({ id, title: { rendered: `P${id}` }, acf: {}, ...extra }) as unknown as StoreProduct

beforeEach(() => {
    m.posts.mockReset().mockResolvedValue({ items: [{ id: 1 }, { id: 2 }] })
    m.categorias.mockReset().mockResolvedValue([{ id: 5, name: 'Merch', slug: 'merch' }])
    m.produtos.mockReset().mockResolvedValue([])
})
afterEach(cleanup)

describe('página /merch', () => {
    it('metadados: título e canonical próprios', () => {
        expect(String(metadata.title)).toContain('Merch de K-pop')
        expect(String(metadata.alternates?.canonical)).toContain('/merch')
    })

    it('mostra os guias de merch e o link para todos os artigos', async () => {
        render((await Merch()) as ReactElement)
        expect(screen.getAllByTestId('guia')).toHaveLength(2)
        expect(screen.getByRole('link', { name: /todos os artigos/ })).toHaveAttribute('href', '/blog?category=merch')
    })

    it('falha do WordPress nos guias: a página segue, sem a seção', async () => {
        m.posts.mockRejectedValue(new Error('wp fora'))
        render((await Merch()) as ReactElement)
        expect(screen.queryByTestId('guia')).toBeNull()
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Merch de K-pop')
    })

    it('falha da loja: nenhuma prateleira, sem quebrar', async () => {
        m.produtos.mockRejectedValue(new Error('wp fora'))
        render((await Merch()) as ReactElement)
        expect(screen.queryByText(/Na loja:/)).toBeNull()
    })

    it('só cria a prateleira que tem 4 produtos ou mais', async () => {
        m.produtos.mockResolvedValue([
            ...[1, 2, 3, 4].map(i => prod(i, { cat: 'lightstick' })),
            ...[5, 6, 7].map(i => prod(i, { cat: 'photocard' })),
        ])
        render((await Merch()) as ReactElement)
        expect(screen.getByText('Na loja: Lightsticks')).toBeInTheDocument()
        expect(screen.queryByText('Na loja: Photocards')).toBeNull()
        expect(screen.getByRole('link', { name: /Ver todos os lightsticks/ })).toHaveAttribute('href', '/loja?categoria=lightstick')
    })
})

describe('ShopRelatedSection', () => {
    it('sem produtos reais (só descobertas ou vazio) não renderiza', () => {
        const a = render(<ShopRelatedSection title="T" products={[]} />)
        expect(a.container).toBeEmptyDOMElement()
        const b = render(<ShopRelatedSection title="T" products={[prod(1, { descoberta: true })]} />)
        expect(b.container).toBeEmptyDOMElement()
    })

    it('prateleira própria: título, aviso de afiliado, link "ver tudo" e bloco medido', () => {
        const { container } = render(<ShopRelatedSection title="Do IU" products={[prod(1), prod(2)]} href="/loja/artista/iu" verTudoLabel="Ver tudo do IU" bloco="ficha-vitrine" />)
        expect(screen.getByRole('heading', { name: 'Do IU' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: /Ver tudo do IU/ })).toHaveAttribute('href', '/loja/artista/iu')
        expect(screen.getByText(/comissão/)).toBeInTheDocument()
        expect(container.querySelector('[data-bloco="ficha-vitrine"]')).not.toBeNull()
        expect(screen.getByTestId('prateleira')).toHaveTextContent('2+0')
    })

    it('separa produtos das descobertas e corta em 10', () => {
        const lista = [...Array.from({ length: 12 }, (_, i) => prod(i + 1)), prod(99, { descoberta: true })]
        render(<ShopRelatedSection title="T" products={lista} />)
        expect(screen.getByTestId('prateleira')).toHaveTextContent('10+1')
    })

    it('sem produtos próprios, a prateleira do grupo assume o topo', () => {
        render(<ShopRelatedSection title="Do integrante" products={[]} secondary={{ title: 'Do grupo', products: [prod(1)] }} />)
        expect(screen.getByRole('heading', { name: 'Do grupo' })).toBeInTheDocument()
        expect(screen.queryByRole('heading', { name: 'Do integrante' })).toBeNull()
    })

    it('com as duas: mostra as duas prateleiras', () => {
        render(<ShopRelatedSection title="Do integrante" products={[prod(1)]} secondary={{ title: 'Do grupo', products: [prod(2)] }} />)
        expect(screen.getAllByRole('heading').map(h => h.textContent)).toEqual(['Do integrante', 'Do grupo'])
    })
})
