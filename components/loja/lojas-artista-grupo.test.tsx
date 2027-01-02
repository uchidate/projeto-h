// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'

// /loja/artista/{slug} e /loja/grupo/{slug}: vitrine de uma ficha, com contrato idêntico.
const m = vi.hoisted(() => ({ artista: vi.fn(), grupo: vi.fn(), produtosArtista: vi.fn(), produtosGrupo: vi.fn() }))

vi.mock('@/lib/wordpress/artists', () => ({ getArtistBySlug: m.artista }))
vi.mock('@/lib/wordpress/groups', () => ({ getGroupBySlug: m.grupo }))
vi.mock('@/lib/wordpress/store', () => ({
    getStoreProductsByArtistId: m.produtosArtista,
    getStoreProductsByGroupId: m.produtosGrupo,
    getStoreProductsDaLoja: vi.fn(),
}))
vi.mock('@/lib/wordpress/store-ranking', () => ({ ordenarPrateleira: (lista: unknown[]) => lista }))
vi.mock('@/components/loja/StoreCard', () => ({
    StoreCard: ({ product, contexto }: { product: { id: number }; contexto: string }) => <div data-testid="produto">{`${product.id}|${contexto}`}</div>,
}))
vi.mock('next/navigation', () => ({ notFound: () => { throw new Error('404') } }))
vi.mock('@/components/i18n/LocalizedLink', () => ({
    default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a>,
}))
vi.mock('next/image', () => ({
    // eslint-disable-next-line @next/next/no-img-element
    default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}))

import Artista, { generateMetadata as metaArtista } from './LojaArtista'
import Grupo, { generateMetadata as metaGrupo } from './LojaGrupo'

const params = (slug: string) => Promise.resolve({ slug })
const ficha = (nome: string) => ({ id: 9, title: { rendered: nome }, featured_image_url: 'https://wp.test/foto.jpg' })
const produto = (id: number) => ({ id, title: { rendered: `Produto ${id}` }, acf: { affiliate_url: 'https://loja.test/p' } })

beforeEach(() => {
    for (const fn of Object.values(m)) fn.mockReset()
})
afterEach(cleanup)

describe.each([
    { rotulo: 'artista', Pagina: Artista, meta: metaArtista, busca: m.artista, produtos: m.produtosArtista, prefixo: 'loja_artista', caminho: '/loja/artista/iu' },
    { rotulo: 'grupo', Pagina: Grupo, meta: metaGrupo, busca: m.grupo, produtos: m.produtosGrupo, prefixo: 'loja_grupo', caminho: '/loja/grupo/iu' },
])('vitrine de $rotulo', ({ Pagina, meta, busca, produtos, prefixo, caminho }) => {
    it('ficha inexistente: 404 na página e metadados vazios', async () => {
        busca.mockResolvedValue(null)
        await expect(Pagina({ params: params('nada') })).rejects.toThrow('404')
        expect(await meta({ params: params('nada') })).toEqual({})
    })

    it('título e canonical seguem o nome da ficha', async () => {
        busca.mockResolvedValue(ficha('IU'))
        const md = await meta({ params: params('iu') })
        expect(md.title).toBe('Loja IU')
        expect(String(md.alternates?.canonical)).toContain(caminho)
    })

    it('lista os produtos com o contexto de clique da vitrine e a posição', async () => {
        busca.mockResolvedValue(ficha('IU'))
        produtos.mockResolvedValue([produto(1), produto(2)])
        render((await Pagina({ params: params('iu') })) as ReactElement)
        expect(screen.getAllByTestId('produto').map(e => e.textContent)).toEqual([`1|${prefixo}:iu`, `2|${prefixo}:iu`])
        expect(screen.getByText(/2 produtos/)).toBeInTheDocument()
        expect(screen.getByText(/links desta página são de afiliados/)).toBeInTheDocument()
    })

    it('um produto só usa o singular', async () => {
        busca.mockResolvedValue(ficha('IU'))
        produtos.mockResolvedValue([produto(1)])
        render((await Pagina({ params: params('iu') })) as ReactElement)
        expect(screen.getByText(/1 produto$/)).toBeInTheDocument()
    })

    it('sem produtos: estado vazio que leva à loja inteira, sem cartões', async () => {
        busca.mockResolvedValue(ficha('IU'))
        produtos.mockResolvedValue([])
        render((await Pagina({ params: params('iu') })) as ReactElement)
        expect(screen.queryByTestId('produto')).toBeNull()
        expect(screen.getByText(/Ainda não temos produtos de IU/)).toBeInTheDocument()
        expect(screen.getAllByRole('link').some(a => a.getAttribute('href') === '/loja')).toBe(true)
    })

    it('mostra a foto da ficha quando existe', async () => {
        busca.mockResolvedValue(ficha('IU'))
        produtos.mockResolvedValue([])
        render((await Pagina({ params: params('iu') })) as ReactElement)
        expect(screen.getByRole('img')).toHaveAttribute('src', 'https://wp.test/foto.jpg')
    })
})
