import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/i18n/config', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/lib/i18n/config')>()
    return { ...actual, ACTIVE_LOCALES: ['pt', 'en'] }
})

const { buildLocalizedIndexNowUrls, buildPostIndexNowUrls, buildPurgeUrls, slugPtDoPost } = await import('./indexnow')

describe('buildLocalizedIndexNowUrls com inglês ativo', () => {
    it('submete só os idiomas com tradução publicada', () => {
        expect(buildLocalizedIndexNowUrls('production', 'o-retorno-do-juiz', ['en']))
            .toEqual(['https://www.example.com/en/productions/o-retorno-do-juiz'])
        expect(buildLocalizedIndexNowUrls('group', 'kard', [])).toEqual([])
        expect(buildLocalizedIndexNowUrls('artist', 'yoona', ['pt', 'es'])).toEqual([])
    })
})

describe('buildPurgeUrls com inglês ativo', () => {
    it('expurga a versão em inglês mesmo sem tradução publicada (a ficha de fallback é servida)', () => {
        expect(buildPurgeUrls('artist', 'yoona')).toEqual([
            'https://www.example.com/pt/artists/yoona',
            'https://www.example.com/en/artists/yoona',
            'https://www.example.com/pt/artists',
            'https://www.example.com/en/artists',
        ])
    })

    it('expurga a listagem em outro idioma do tipo do item', () => {
        expect(buildPurgeUrls('group', 'kard')).toContain('https://www.example.com/en/groups')
        expect(buildPurgeUrls('production', 'x')).toContain('https://www.example.com/en/productions')
    })

    it('tipos sem versão em outro idioma expurgam só a original', () => {
        expect(buildPurgeUrls('post', 'guia-do-kpop')).toEqual(['https://www.example.com/pt/blog/guia-do-kpop'])
    })
})

describe('buildPostIndexNowUrls (blog: URL pública usa o slug do português)', () => {
    it('original com tradução: PT e /en com o slug do PT', () => {
        expect(buildPostIndexNowUrls('guia-do-kpop', { pt: 'guia-do-kpop', en: 'kpop-guide' })).toEqual([
            'https://www.example.com/pt/blog/guia-do-kpop',
            'https://www.example.com/en/blog/guia-do-kpop',
        ])
    })

    it('nunca usa o slug da tradução na URL', () => {
        const urls = buildPostIndexNowUrls('guia-do-kpop', { pt: 'guia-do-kpop', en: 'kpop-guide' })
        expect(urls.join(' ')).not.toContain('kpop-guide')
    })

    it('tradução desatualizada (stale) ou de idioma inativo fica de fora', () => {
        expect(buildPostIndexNowUrls('guia', { pt: 'guia', en: { slug: 'guide', stale: true }, es: 'guia-es' }))
            .toEqual(['https://www.example.com/pt/blog/guia'])
    })

    it('sem traduções devolve só a URL do português', () => {
        expect(buildPostIndexNowUrls('guia', {})).toEqual(['https://www.example.com/pt/blog/guia'])
        expect(buildPostIndexNowUrls('guia', null)).toEqual(['https://www.example.com/pt/blog/guia'])
    })

    it('slug do PT inválido não gera URL', () => {
        expect(buildPostIndexNowUrls('a/b', { en: 'x' })).toEqual([])
    })
})

describe('slugPtDoPost', () => {
    it('lê o slug do PT e devolve null quando o grupo não tem PT', () => {
        expect(slugPtDoPost({ pt: 'a', en: 'b' })).toBe('a')
        expect(slugPtDoPost({ en: 'b' })).toBeNull()
        expect(slugPtDoPost(undefined)).toBeNull()
    })
})
