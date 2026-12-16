import { describe, it, expect } from 'vitest'
import { buildOgImageUrl, baseOG, baseTwitter, compartilhamento, SITE_URL, SITE_NAME, OG_IMAGE } from './site'

describe('buildOgImageUrl', () => {
    it('inclui apenas o title quando nenhum campo opcional é passado', () => {
        const url = buildOgImageUrl({ title: 'Meu Título' })
        expect(url).toBe(`${SITE_URL}/api/og?${new URLSearchParams({ title: 'Meu Título' }).toString()}`)
    })

    it('inclui subtitle, image e type quando fornecidos', () => {
        const url = buildOgImageUrl({ title: 'X', subtitle: 'Sub', image: 'https://x.com/img.jpg', type: 'artist' })
        expect(url).toContain('subtitle=Sub')
        expect(url).toContain(`image=${encodeURIComponent('https://x.com/img.jpg')}`)
        expect(url).toContain('type=artist')
    })

    it('não inclui subtitle/image/type quando omitidos (undefined)', () => {
        const url = buildOgImageUrl({ title: 'X' })
        expect(url).not.toContain('subtitle=')
        expect(url).not.toContain('image=')
        expect(url).not.toContain('type=')
    })
})

describe('baseOG', () => {
    it('monta o objeto OG com siteName, type website e a imagem padrão', () => {
        const og = baseOG('https://x.com/pagina')
        expect(og).toEqual({
            siteName: SITE_NAME,
            type: 'website',
            url: 'https://x.com/pagina',
            images: [OG_IMAGE],
        })
    })
})

describe('baseTwitter', () => {
    it('monta o card summary_large_image com a imagem padrão', () => {
        expect(baseTwitter()).toEqual({
            card: 'summary_large_image',
            images: [OG_IMAGE.url],
        })
    })
})

describe('compartilhamento', () => {
    it('monta og e twitter com a imagem gerada, título e URL da própria página', () => {
        const c = compartilhamento({ titulo: 'Guias', descricao: 'Desc', caminho: '/guias' })
        const imagem = buildOgImageUrl({ title: 'Guias', subtitle: 'Desc' })
        expect(c.openGraph).toMatchObject({ url: `${SITE_URL}/pt/guias`, title: 'Guias', description: 'Desc', images: [{ url: imagem, width: 1200, height: 630 }] })
        expect(c.twitter).toMatchObject({ card: 'summary_large_image', images: [imagem] })
    })
    it('sem descrição não emite o campo', () => {
        expect(compartilhamento({ titulo: 'T', caminho: '/t' }).openGraph).not.toHaveProperty('description')
    })
})
