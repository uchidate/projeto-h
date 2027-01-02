// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'

const m = vi.hoisted(() => ({ todas: vi.fn(), espaco: vi.fn(), tile: vi.fn() }))

vi.mock('next-intl/server', () => ({
    getTranslations: async ({ namespace }: { namespace: string }) => {
        const t = (chave: string, v?: Record<string, unknown>) => `${namespace}.${chave}${v ? `:${Object.values(v).join(',')}` : ''}`
        return t
    },
}))
vi.mock('@/lib/wordpress/fandoms', () => ({ getAllFandoms: m.todas }))
vi.mock('@/lib/config/ads', () => ({ ADSENSE: { slots: { inline: 'slot' } } }))
vi.mock('@/components/anuncios/AdSlotInline', () => ({ AdSlotInline: ({ layout }: { layout: string }) => <div data-testid="anuncio">{layout}</div> }))
vi.mock('@/components/seo/BreadcrumbJsonLd', () => ({ BreadcrumbJsonLd: () => null }))
vi.mock('@/components/seo/JsonLd', () => ({ JsonLd: ({ data }: { data: unknown }) => <script data-testid="jsonld" type="application/ld+json">{JSON.stringify(data)}</script> }))
vi.mock('@/components/quiz/QuizWidget', () => ({ QuizWidget: () => <div data-testid="quiz" /> }))
vi.mock('@/components/ui/SearchInput', () => ({ SearchInput: ({ current }: { current?: string }) => <input aria-label="busca" defaultValue={current} /> }))
vi.mock('@/components/fandoms/EspacoDoFa', () => ({
    EspacoDoFa: (p: { cartoes: unknown[]; busca?: string }) => { m.espaco(p); return <div data-testid="espaco">{p.cartoes.length}</div> },
}))
vi.mock('@/components/groups/lista/GroupTile', () => ({
    GroupTile: (p: { group: { id: number }; emLinha: { ver: string; desde: (y: number) => string; fotoAlt: (n: string) => string } }) => {
        m.tile(p)
        return <div data-testid="tile">{`${p.group.id}|${p.emLinha.ver}|${p.emLinha.desde(2020)}|${p.emLinha.fotoAlt('X')}`}</div>
    },
}))
vi.mock('@/components/i18n/LocalizedLink', () => ({
    default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a>,
}))

import { FandomsPage } from './FandomsPage'
import FandomsIndex, { generateMetadata } from './FandomsIndex'
import { NomeDaTorcida } from './EnriquecerTorcida'
import { FandomGroupCard } from './FandomGroupCard'
import { OutrasTorcidas } from './OutrasTorcidas'
import { FandomSidebarFicha } from './FandomSidebarFicha'

type Torcida = { id: number; slug: string; name: string; color?: string; groups: unknown[] }
const grupo = (id: number, titulo: string, acf: Record<string, unknown> = {}) => ({ id, slug: `g${id}`, title: { rendered: titulo }, acf })
const torcida = (id: number, name: string, groups = [grupo(id, `Grupo ${id}`)]): Torcida => ({ id, slug: `t${id}`, name, groups })
const params = (search?: string) => Promise.resolve({ search })

beforeEach(() => { m.todas.mockReset(); m.espaco.mockReset(); m.tile.mockReset() })
afterEach(cleanup)

describe('FandomsPage', () => {
  it('com torcidas: grade, explicação, anúncio e JSON-LD com o total', async () => {
    const { container } = render((await FandomsPage({ fandoms: [torcida(1, 'ARMY'), torcida(2, 'ONCE')] as never })) as ReactElement)
    expect(screen.getByTestId('espaco')).toHaveTextContent('2')
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('client.fandoms.whatTitle')
    expect(screen.getByTestId('anuncio')).toHaveTextContent('feed')
    const ld = JSON.parse(container.querySelector('[data-testid="jsonld"]')!.textContent!)
    expect(ld.mainEntity.numberOfItems).toBe(2)
    expect(ld.mainEntity.itemListElement.map((i: { name: string }) => i.name)).toEqual(['ARMY', 'ONCE'])
  })

  it('cartão da torcida leva cor padrão, grupo principal e encerrado só quando todos encerraram', async () => {
    render((await FandomsPage({ fandoms: [
      torcida(1, 'A', [grupo(1, 'G1', { active: false }), grupo(2, 'G2', { active: false })]),
      torcida(2, 'B', [grupo(3, 'G3', { active: false }), grupo(4, 'G4')]),
    ] as never })) as ReactElement)
    const [a, b] = m.espaco.mock.calls[0][0].cartoes
    expect(a).toMatchObject({ slug: 't1', cor: '#c39bff', grupoSlug: 'g1', grupos: ['G1', 'G2'], encerrado: true })
    expect(b.encerrado).toBe(false)
  })

  it('sem torcidas: estado vazio, sem grade nem anúncio; com busca, a mensagem cita a busca', async () => {
    render((await FandomsPage({ fandoms: [], search: 'xyz' })) as ReactElement)
    expect(screen.queryByTestId('espaco')).toBeNull()
    expect(screen.queryByTestId('anuncio')).toBeNull()
    expect(screen.getByText('client.fandoms.emptySearch:xyz')).toBeInTheDocument()
    cleanup()
    render((await FandomsPage({ fandoms: [] })) as ReactElement)
    expect(screen.getByText('client.fandoms.emptyNone')).toBeInTheDocument()
  })

  it('repassa a busca ao espaço do fã', async () => {
    render((await FandomsPage({ fandoms: [torcida(1, 'ARMY')] as never, search: 'bts' })) as ReactElement)
    expect(m.espaco.mock.calls[0][0].busca).toBe('bts')
  })
})

describe('página /fandoms', () => {
  beforeEach(() => m.todas.mockResolvedValue([torcida(1, 'ARMY', [grupo(1, 'BTS')]), torcida(2, 'ONCE', [grupo(2, 'TWICE')])]))

  // A página devolve <FandomsPage ...> (componente assíncrono): lemos as props do elemento.
  const paginaDe = async (search?: string) => {
    const el = (await FandomsIndex({ searchParams: params(search) })) as ReactElement<{ children: ReactElement<{ fandoms: { name: string }[]; search?: string }>[] }>
    const filhos = Array.isArray(el.props.children) ? el.props.children : [el.props.children]
    return filhos.find(f => f && f.props && 'fandoms' in f.props)!.props
  }

  it('a busca casa o nome da torcida e também o nome do grupo', async () => {
    expect((await paginaDe('bts')).fandoms.map(f => f.name)).toEqual(['ARMY'])
    expect((await paginaDe('once')).fandoms.map(f => f.name)).toEqual(['ONCE'])
    expect((await paginaDe('BTS')).fandoms).toHaveLength(1)
  })

  it('sem busca lista todas e a busca segue para a página sem alteração', async () => {
    const p = await paginaDe()
    expect(p.fandoms).toHaveLength(2)
    expect((await paginaDe('bts')).search).toBe('bts')
  })

  it('mostra o quiz no fim da página', async () => {
    const el = (await FandomsIndex({ searchParams: params() })) as ReactElement<{ children: ReactElement[] }>
    const filhos = el.props.children as ReactElement[]
    expect(filhos[filhos.length - 1].props).toMatchObject({ category: 'k-pop', title: 'client.fandoms.quizTitle' })
  })

  it('metadados: busca fica fora do índice e sem hreflang; sem busca é indexável', async () => {
    const comBusca = await generateMetadata({ searchParams: params('bts') })
    expect(comBusca.robots).toEqual({ index: false, follow: true })
    expect(String(comBusca.alternates?.canonical)).toContain('?search=bts')
    const semBusca = await generateMetadata({ searchParams: params() })
    expect(semBusca.robots).toBeUndefined()
    expect(semBusca.title).toBe('client.fandoms.metaTitle')
  })
})

describe('peças da página da torcida', () => {
  it('NomeDaTorcida mostra a história do nome quando alguma curiosidade a cita, em qualquer grupo', () => {
    render(<NomeDaTorcida nome="ARMY" cor="#fff" ink="#000" grupos={[grupo(1, 'A') as never, grupo(2, 'B', { curiosidades: ['  ', 'O nome ARMY significa...'] }) as never]} />)
    expect(screen.getByRole('heading')).toHaveTextContent('De onde vem o nome ARMY?')
    expect(screen.getByText('O nome ARMY significa...')).toBeInTheDocument()
  })

  it('NomeDaTorcida some sem curiosidade que cite o nome', () => {
    const { container } = render(<NomeDaTorcida nome="ARMY" cor="#fff" ink="#000" grupos={[grupo(1, 'A', { curiosidades: ['Outra coisa'] }) as never]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('FandomGroupCard entrega o cartão em linha com os textos do idioma', async () => {
    render((await FandomGroupCard({ group: grupo(7, 'G') as never, cor: '#f0f', tinta: '#000' })) as ReactElement)
    expect(screen.getByTestId('tile')).toHaveTextContent('7|client.fandoms.cardSee|client.fandoms.cardSince:2020|client.fandoms.cardPhotoAlt:X')
  })

  it('OutrasTorcidas: some sem itens; com itens, um link por torcida', () => {
    const vazio = render(<OutrasTorcidas torcidas={[]} />)
    expect(vazio.container).toBeEmptyDOMElement()
    cleanup()
    render(<OutrasTorcidas torcidas={[{ slug: 'once', nome: 'ONCE', cor: '#f00', grupo: 'TWICE' }]} />)
    expect(screen.getByRole('link')).toHaveAttribute('href', '/fandoms/once')
  })

  it('FandomSidebarFicha: lightstick opcional, no máximo 5 torcidas e anúncio lateral', () => {
    const outras = Array.from({ length: 8 }, (_, i) => ({ slug: `t${i}`, nome: `T${i}`, cor: '#000', grupo: 'G' }))
    render(<FandomSidebarFicha lightstick="Army Bomb" outras={outras} />)
    expect(screen.getByText(/Army Bomb/)).toBeInTheDocument()
    expect(screen.getAllByRole('link')).toHaveLength(5)
    expect(screen.getByTestId('anuncio')).toHaveTextContent('sidebar')
    cleanup()
    render(<FandomSidebarFicha lightstick={null} outras={[]} />)
    expect(screen.queryByText('Lightstick')).toBeNull()
  })
})
