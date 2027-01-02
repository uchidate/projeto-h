// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'

const m = vi.hoisted(() => ({
    streaming: vi.fn(), artistas: vi.fn(), grupos: vi.fn(), vitrine: vi.fn(), recurso: vi.fn(), metadataDaRota: vi.fn(),
}))

vi.mock('next-intl/server', () => ({
    getTranslations: async ({ namespace }: { namespace: string }) => (chave: string) => `${namespace}.${chave}`,
}))
vi.mock('@/lib/wordpress/artists', () => ({ getStreamingArtists: m.streaming, getTrendingArtists: m.artistas }))
vi.mock('@/lib/wordpress/groups', () => ({ getTrendingGroups: m.grupos }))
vi.mock('@/lib/wordpress/vitrine', () => ({ getVitrineGeral: m.vitrine }))
vi.mock('@/lib/i18n/recursos', () => ({ temRecurso: m.recurso }))
vi.mock('@/lib/i18n/metadata-pagina', () => ({ metadataDaRota: m.metadataDaRota }))
vi.mock('@/lib/config/ads', () => ({ ADSENSE: { slots: { inline: 'slot-1' } } }))
vi.mock('@/components/anuncios/AdSlotInline', () => ({ AdSlotInline: () => <div data-testid="anuncio" /> }))
vi.mock('@/components/artists/ArtistCard', () => ({ ArtistCard: ({ artist, variant }: { artist: { id: number }; variant: string }) => <div data-testid="artista">{`${artist.id}|${variant}`}</div> }))
vi.mock('@/components/groups/lista/GroupTile', () => ({ GroupTile: ({ group }: { group: { id: number } }) => <div data-testid="grupo">{group.id}</div> }))
vi.mock('@/components/loja/LojaEmLinha', () => ({ LojaEmLinha: ({ bloco }: { bloco: string }) => <div data-testid="loja">{bloco}</div> }))
vi.mock('@/components/quiz/QuizWidget', () => ({ QuizWidget: () => <div data-testid="quiz" /> }))
vi.mock('@/components/seo/BreadcrumbJsonLd', () => ({ BreadcrumbJsonLd: () => null }))
vi.mock('@/components/i18n/LocalizedLink', () => ({
    default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a>,
}))

import TrendingPage, { metadataDaPagina } from './TrendingPage'

const lista = (n: number, base = 1) => Array.from({ length: n }, (_, i) => ({ id: base + i }))

beforeEach(() => {
    m.streaming.mockReset().mockResolvedValue(lista(2, 100))
    m.artistas.mockReset().mockResolvedValue(lista(3, 200))
    m.grupos.mockReset().mockResolvedValue(lista(2, 300))
    m.vitrine.mockReset().mockResolvedValue([])
    m.recurso.mockReset().mockReturnValue(true)
    m.metadataDaRota.mockReset().mockReturnValue({ title: 'ok' })
})
afterEach(cleanup)

describe('página /trending', () => {
    it('monta as três seções e o anúncio entre a primeira e a segunda', async () => {
        render((await TrendingPage({ locale: 'pt' })) as ReactElement)
        expect(screen.getAllByTestId('artista')).toHaveLength(5)
        expect(screen.getAllByTestId('grupo')).toHaveLength(2)
        expect(screen.getAllByTestId('anuncio')).toHaveLength(1)
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('client.trendingPage.title')
    })

    it('artistas em alta e em streaming usam o cartão de catálogo', async () => {
        render((await TrendingPage({ locale: 'pt' })) as ReactElement)
        expect(screen.getAllByTestId('artista').every(e => e.textContent?.endsWith('|catalog'))).toBe(true)
    })

    it('sem streaming a seção de paradas some, mas o resto fica', async () => {
        m.streaming.mockResolvedValue([])
        render((await TrendingPage({ locale: 'pt' })) as ReactElement)
        expect(screen.queryByText('client.trendingPage.chartsTitle')).toBeNull()
        expect(screen.getAllByTestId('artista')).toHaveLength(3)
    })

    it('loja e quiz só aparecem nos idiomas que têm o recurso', async () => {
        render((await TrendingPage({ locale: 'pt' })) as ReactElement)
        expect(screen.getByTestId('loja')).toHaveTextContent('trending-loja-meio')
        expect(screen.getByTestId('quiz')).toBeInTheDocument()
        cleanup()
        m.recurso.mockReturnValue(false)
        render((await TrendingPage({ locale: 'en' })) as ReactElement)
        expect(screen.queryByTestId('loja')).toBeNull()
        expect(screen.queryByTestId('quiz')).toBeNull()
        expect(m.vitrine).toHaveBeenCalledTimes(1)
    })

    it('artistas e grupos em alta vazios juntos: lança para o ISR manter a página anterior', async () => {
        m.artistas.mockResolvedValue([])
        m.grupos.mockResolvedValue([])
        await expect(TrendingPage({ locale: 'pt' })).rejects.toThrow(/trending/)
    })

    it('só artistas em alta vazios, com grupos: a página sai normalmente', async () => {
        m.artistas.mockResolvedValue([])
        render((await TrendingPage({ locale: 'pt' })) as ReactElement)
        expect(screen.getAllByTestId('grupo')).toHaveLength(2)
    })

    it('metadados saem da rota trending com título e descrição do idioma', async () => {
        await metadataDaPagina('pt')
        expect(m.metadataDaRota).toHaveBeenCalledWith({
            locale: 'pt', rota: 'trending', titulo: 'client.trendingPage.title', descricao: 'client.trendingPage.description',
        })
    })
})
