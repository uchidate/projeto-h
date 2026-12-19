import { describe, expect, it } from 'vitest'
import { camposDoGrupo } from './groups'
import { camposDeTraducaoDaListagem } from './campos-traducao'

describe('camposDoGrupo', () => {
    it('listagem pede só a tradução do idioma da página', () => {
        const campos = camposDoGrupo('en')
        expect(campos).toContain(',acf,former_member_slugs,')
        expect(campos).toContain(camposDeTraducaoDaListagem('en'))
        expect(campos.split(',')).not.toContain('translations')
        expect(camposDoGrupo(undefined)).not.toContain('translations')
    })

    it('ficha (por slug) mantém translations inteiro', () => {
        expect(camposDoGrupo('en', false, 'sf9')).toContain(',acf,former_member_slugs,translations')
    })

    it('leve pede só a estreia, as notícias recentes e, com idioma, título e stale daquele idioma', () => {
        const campos = camposDoGrupo('ja', true).split(',')
        expect(campos).toContain('acf.debut_date')
        expect(campos).toContain('acf.noticias_14d')
        expect(campos).toContain('translations.ja.title')
        expect(campos).toContain('translations.ja.stale')
        expect(campos).not.toContain('acf')
        expect(campos).not.toContain('translations')
    })

    it('leve sem idioma não pede tradução', () => {
        expect(camposDoGrupo(undefined, true)).toBe('id,slug,title,date,featured_image_url,acf.debut_date,acf.noticias_14d')
    })
})

describe('camposDeTraducaoDaListagem', () => {
    it('lista título, resumo, acf e stale do idioma, sem content', () => {
        expect(camposDeTraducaoDaListagem('es')).toBe('translations.es.title,translations.es.excerpt,translations.es.acf,translations.es.stale')
    })
})
