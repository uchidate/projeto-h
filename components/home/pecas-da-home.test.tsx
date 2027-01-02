// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import type { WPPost } from '@/lib/wordpress/types'
import type { StoreProduct } from '@/lib/wordpress/store'

vi.mock('next-intl/server', () => ({
    getTranslations: async ({ namespace }: { namespace: string }) => (k: string, v?: Record<string, unknown>) => `${namespace}.${k}${v ? `:${Object.values(v).join(',')}` : ''}`,
}))
vi.mock('@/components/home/postLink', () => ({ postLink: (slug: string) => ({ href: `/blog/${slug}` }) }))
vi.mock('@/lib/home/catStyle', () => ({ homeCatStyle: () => ({ color: '#111', bg: '#eee' }), homeCatName: (_p: unknown, _m: unknown, fallback: string) => fallback }))
vi.mock('@/components/home/AbasCelular', () => ({
    AbasCelular: ({ abas, children, className }: { abas: { chave: string }[]; children: ReactNode; className?: string }) => <div data-testid="abas" className={className} data-abas={abas.map(a => a.chave).join(',')}>{children}</div>,
}))
vi.mock('@/components/ui/FaixaComSetas', () => ({ FaixaComSetas: ({ children }: { children: ReactNode }) => <div data-testid="faixa">{children}</div> }))
vi.mock('@/components/home/HomeProdutoMini', () => ({ HomeProdutoMini: ({ product }: { product: { id: number } }) => <div data-testid="mini">{product.id}</div> }))
vi.mock('@/components/home/HomeLojaCard', () => ({
    HomeLojaCard: ({ product, posicao, vendidos, selo }: { product: { id: number }; posicao: number; vendidos: string; selo?: string }) => <div data-testid="card">{`${product.id}|${posicao}|${vendidos}|${selo ?? '-'}`}</div>,
}))
vi.mock('@/components/ui/SectionTitleBar', () => ({ SectionTitleBar: ({ title }: { title: string }) => <h2>{title}</h2> }))
vi.mock('@/components/ui/DivisorNumerado', () => ({
    DivisorNumerado: (p: { n: number; chave: string; cor: string; titulo: string; sub: string }) => <div data-testid="divisor">{`${p.n}|${p.chave}|${p.cor}|${p.titulo}|${p.sub}`}</div>,
}))
vi.mock('@/components/i18n/LocalizedLink', () => ({
    default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a>,
}))
vi.mock('next/image', () => ({
    // eslint-disable-next-line @next/next/no-img-element
    default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}))

import { HomeEditorias } from './HomeEditorias'
import { HomeLoja } from './HomeLoja'
import { HomeKicker } from './HomeKicker'
import { HomeEditorialHubs } from './HomeEditorialHubs'
import { HomeAssuntos } from './HomeAssuntos'
import { HomeQuizBanner } from './HomeQuizBanner'
import { HomeCapitulo } from './HomeCapitulo'

afterEach(cleanup)

const post = (id: number) => ({ id, slug: `p${id}`, date: '2026-11-17T12:00:00', title: { rendered: `Post ${id}` } }) as unknown as WPPost
const coluna = (chave: string, cor: string, n: number) => ({ coluna: { chave, cor, categoria: `cat-${chave}` }, posts: Array.from({ length: n }, (_, i) => post(i + 1)) }) as never
const produto = (id: number, extra: Record<string, unknown> = {}) => ({ id, title: { rendered: `P${id}` }, acf: { price: 'R$ 50,00', ...extra } }) as unknown as StoreProduct
const hubs = [
    { label: 'K-pop', href: '/blog?category=kpop', color: '#f0f', detail: 'Notícias', hangul: '케이' },
    { label: 'Doramas', href: '/blog?category=doramas', color: '#0ff', detail: 'Séries', hangul: '' },
]

describe('HomeEditorias', () => {
    it('sem colunas não renderiza', async () => {
        expect(await HomeEditorias({ editorias: [] })).toBeNull()
    })

    it('uma coluna por editoria, com abertura, lista curta e link para a categoria', async () => {
        render((await HomeEditorias({ editorias: [coluna('kpop', '#f00', 3), coluna('doramas', '#0f0', 2)] })) as ReactElement)
        expect(screen.getByTestId('abas')).toHaveAttribute('data-abas', 'kpop,doramas')
        expect(screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)).toEqual(['home.editorias.kpop', 'home.editorias.doramas'])
        const hrefs = screen.getAllByRole('link').map(a => a.getAttribute('href'))
        expect(hrefs).toContain('/pt/blog?category=cat-kpop')
        expect(hrefs).toContain('/blog/p1')
        expect(hrefs).toContain('/blog/p3')
    })

    it('prateleira da loja só aparece na coluna que tem produtos', async () => {
        render((await HomeEditorias({ editorias: [coluna('kpop', '#f00', 2), coluna('doramas', '#0f0', 2)], prateleiras: { kpop: [produto(1), produto(2)] } as never })) as ReactElement)
        expect(screen.getAllByTestId('mini')).toHaveLength(2)
        expect(screen.getAllByTestId('faixa')).toHaveLength(1)
        expect(screen.getByText('home.editorias.loja.kpop')).toBeInTheDocument()
    })

    it('com 3 colunas usa a grade de 3; com 2, a de 2', async () => {
        const tres = render((await HomeEditorias({ editorias: [coluna('a', '#1', 1), coluna('b', '#2', 1), coluna('c', '#3', 1)] })) as ReactElement)
        expect(tres.getByTestId('abas').className).toContain('lg:grid-cols-3')
        cleanup()
        const duas = render((await HomeEditorias({ editorias: [coluna('a', '#1', 1), coluna('b', '#2', 1)] })) as ReactElement)
        expect(duas.getByTestId('abas').className).toContain('lg:grid-cols-2')
    })
})

describe('HomeLoja', () => {
    it('sem produtos não aparece', async () => {
        expect(await HomeLoja({ produtos: [] })).toBeNull()
    })

    it('mostra aviso de comissão, links para a loja e um cartão por produto com a posição', async () => {
        render((await HomeLoja({ produtos: [produto(1), produto(2)] })) as ReactElement)
        expect(screen.getByText('home.loja.aviso')).toBeInTheDocument()
        expect(screen.getAllByRole('link').every(a => a.getAttribute('href') === '/loja')).toBe(true)
        const cartoes = screen.getAllByTestId('card').map(c => c.textContent!.split('|'))
        expect(cartoes.map(c => [c[0], c[1]])).toEqual([['1', '1'], ['2', '2']])
    })

    it('selo de queda de preço só quando o histórico prova a queda (2 leituras na janela, preço atual menor)', async () => {
        const dia = (atras: number) => new Date(Date.now() - atras * 864e5).toISOString().slice(0, 10)
        const caiu = produto(1, { price: 'R$ 50,00', price_history: [{ date: dia(10), price: 'R$ 90,00' }, { date: dia(2), price: 'R$ 80,00' }] })
        const umaLeitura = produto(2, { price: 'R$ 50,00', price_history: [{ date: dia(2), price: 'R$ 80,00' }] })
        const semHistorico = produto(3)
        render((await HomeLoja({ produtos: [caiu, umaLeitura, semHistorico] })) as ReactElement)
        expect(screen.getAllByTestId('card').map(c => c.textContent!.split('|')[3])).toEqual(['home.loja.precoCaiu', '-', '-'])
    })
})

describe('HomeKicker', () => {
    it('mostra o nome da categoria, com o texto padrão "artigo" quando não há', async () => {
        render((await HomeKicker({ post: post(1) })) as ReactElement)
        expect(screen.getByText('home.comum.artigo')).toHaveStyle({ color: '#111', backgroundColor: '#eee' })
    })
})

describe('HomeEditorialHubs e HomeAssuntos', () => {
    it('hubs: cada atalho aparece nas duas versões (celular e desktop) com o mesmo destino', async () => {
        render((await HomeEditorialHubs({ hubs })) as ReactElement)
        expect(screen.getAllByRole('link', { name: /K-pop/ })).toHaveLength(2)
        expect(screen.getAllByRole('link', { name: /Doramas/ }).every(a => a.getAttribute('href') === '/blog?category=doramas')).toBe(true)
        expect(screen.getByText('home.hubs.titulo')).toBeInTheDocument()
    })

    it('assuntos: sem atalhos não aparece; com atalhos, uma linha com o rótulo da faixa', async () => {
        expect(await HomeAssuntos({ hubs: [] })).toBeNull()
        render((await HomeAssuntos({ hubs })) as ReactElement)
        expect(screen.getByRole('navigation')).toHaveAttribute('aria-label', 'home.assuntos.rotulo')
        expect(screen.getAllByRole('link').map(a => a.textContent)).toEqual(['K-pop', 'Doramas'])
    })
})

describe('HomeQuizBanner e HomeCapitulo', () => {
    it('banner do quiz leva à rota do quiz do idioma', async () => {
        render((await HomeQuizBanner({})) as ReactElement)
        expect(screen.getByRole('link')).toHaveAttribute('href', expect.stringContaining('quiz'))
        render((await HomeQuizBanner({ locale: 'en' })) as ReactElement)
        expect(screen.getAllByRole('link')[1].getAttribute('href')).toMatch(/^\/en/)
    })

    it('capítulo passa número, cor e textos da chave ao divisor', async () => {
        render((await HomeCapitulo({ n: 3, chave: 'aprenda', cor: '#abc' })) as ReactElement)
        expect(screen.getByTestId('divisor')).toHaveTextContent('3|aprenda|#abc|home.capitulos.aprenda.titulo|home.capitulos.aprenda.sub')
    })
})
