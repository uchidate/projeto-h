import { describe, expect, it } from 'vitest'
import type { WPProduction } from '@/lib/wordpress/types'
import { buildProductionProfileModel, sinopseResumo } from './productionProfile'

function production(overrides: Partial<WPProduction> = {}): WPProduction {
    return {
        id: 1, slug: 'drama', status: 'publish', date: '2020-01-01', modified: '2020-01-01',
        title: { rendered: 'Meu &amp; Drama' }, content: { rendered: '<p>Sinopse longa.</p>' },
        excerpt: { rendered: '<p>Resumo editorial.</p>' }, featured_media: 0,
        ...overrides,
    }
}

describe('buildProductionProfileModel', () => {
    it('traduz o nome dos gêneros no idioma da página e mantém o slug', () => {
        const prod = production({
            _embedded: { 'wp:term': [[
                { id: 2, name: 'Ação', slug: 'acao', taxonomy: 'production_genre', count: 1 },
                { id: 3, name: 'Comédia', slug: 'comedia', taxonomy: 'production_genre', count: 1 },
            ]] },
        })
        expect(buildProductionProfileModel(prod, 'en').genres.map(g => [g.name, g.slug])).toEqual([['Action', 'acao'], ['Comedy', 'comedia']])
        expect(buildProductionProfileModel(prod, 'pt').genres.map(g => g.name)).toEqual(['Ação', 'Comédia'])
    })

    it('normaliza apresentação, termos e campos derivados', () => {
        const model = buildProductionProfileModel(production({
            acf: {
                type: 'drama', year: 2024, status_production: 'completed',
                gallery_urls: ['https://img.test/1.jpg'], curiosidades: ['Fato'],
                trailer_url: 'https://youtube.com/watch?v=abcdefghijk',
            },
            _embedded: { 'wp:term': [[
                { id: 2, name: 'Romance', slug: 'romance', taxonomy: 'production_genre', count: 1 },
                { id: 3, name: 'Netflix', slug: 'netflix', taxonomy: 'production_platform', count: 1 },
            ]] },
            production_cast: [{ slug: 'atriz', role: 'Protagonista' }],
        }))

        expect(model.title).toBe('Meu & Drama')
        expect(model.displayType).toBe('Série')
        expect(model.schemaType).toBe('TVSeries')
        expect(model.genres.map(term => term.slug)).toEqual(['romance'])
        expect(model.primaryPlatform).toBe('Netflix')
        expect(model.backdropUrl).toBe('https://img.test/1.jpg')
        expect(model.hasTrailer).toBe(true)
        expect(model.castRoles.get('atriz')).toBe('Protagonista')
        expect(model.statusInfo?.label).toBe('Concluído')
    })

    it('aplica defaults seguros e rejeita trailer inválido', () => {
        const model = buildProductionProfileModel(production({ acf: { trailer_url: 'não-é-youtube' } }))

        expect(model.hasTrailer).toBe(false)
        expect(model.genres).toEqual([])
        expect(model.platforms).toEqual([])
        expect(model.galleryUrls).toEqual([])
        expect(model.facts).toEqual([])
        expect(model.releaseLabel).toBeNull()
        expect(model.schemaType).toBe('TVSeries')
    })

    it('usa Movie no schema e backdrop explícito antes da galeria', () => {
        const model = buildProductionProfileModel(production({
            acf: { type: 'movie', backdrop_url: 'https://img.test/backdrop.jpg', gallery_urls: ['https://img.test/gallery.jpg'] },
        }))
        expect(model.schemaType).toBe('Movie')
        expect(model.backdropUrl).toBe('https://img.test/backdrop.jpg')
    })
})


describe('sinopseResumo', () => {
    const ficha = '<p>Tudo Bem Não Ser Normal (2020) é uma série sul-coreana de 16 episódios, de cerca de 77 minutos cada.</p>'
    const sinopse = '<p>O encontro entre uma escritora de livros infantis e um cuidador de doentes mentais dá início a uma jornada de superação dos problemas emocionais que ambos enfrentam.</p>'
    const elenco = '<p>No elenco: Kim Soo-hyun (como Moon Gang-tae), Seo Yea-ji (como Ko Moon-young), Oh Jung-se e muitos outros atores do elenco principal.</p>'

    it('pula a linha de ficha e devolve a sinopse real', () => {
        expect(sinopseResumo(ficha + '<p></p>' + sinopse + elenco)).toMatch(/^O encontro entre uma escritora/)
    })

    it('nunca devolve o parágrafo de elenco', () => {
        expect(sinopseResumo(ficha + elenco)).toBe('')
    })

    it('sem sinopse aproveitável devolve vazio, não texto genérico', () => {
        expect(sinopseResumo('<p>curto</p>')).toBe('')
        expect(sinopseResumo('')).toBe('')
    })

    it('limita o tamanho para caber no resumo, sem cortar palavra', () => {
        const resumo = sinopseResumo(`<p>${'palavra '.repeat(200)}</p>`)
        expect(resumo.length).toBeLessThanOrEqual(420)
        expect(resumo).toMatch(/ palavra…$/)
    })

    it('pula a linha de ficha também em inglês e espanhol', () => {
        const en = '<p>It’s Okay to Not Be Okay (2020) is a South Korean series of 16 episodes, each about 77 minutes long.</p>'
        const es = '<p>Está bien no estar bien (2020) es una serie surcoreana de 16 episodios, de unos 77 minutos cada uno.</p>'
        expect(sinopseResumo(en + sinopse)).toMatch(/^O encontro/)
        expect(sinopseResumo(es + sinopse)).toMatch(/^O encontro/)
    })

    it('alimenta o FAQ e o JSON-LD, com o excerpt só de reserva', () => {
        const comSinopse = buildProductionProfileModel(production({ content: { rendered: ficha + sinopse } }))
        expect(comSinopse.synopsis).toMatch(/^O encontro entre uma escritora/)
        expect(buildProductionProfileModel(production()).synopsis).toBe('Resumo editorial.')
    })
})
