import { describe, expect, it } from 'vitest'
import { tipoDePagina } from './tipoDePagina'

describe('tipoDePagina', () => {
    it.each([
        ['/', 'home'],
        ['/blog', 'listagem-blog'],
        ['/blog/um-post', 'artigo'],
        ['/productions/x', 'ficha-producao'],
        ['/productions', 'listagem-producoes'],
        ['/artists/y', 'ficha-artista'],
        ['/groups/z', 'ficha-grupo'],
        ['/guias/doramas-romanticos', 'guia'],
        ['/entrar', 'conta'],
        ['/minhas-listas', 'area-logada'],
        ['/termos', 'outra'],
        // Idioma não muda o tipo: em 12/2026, 2.904 vistas em 7 dias caíam em "outra" por isso.
        ['/en', 'home'],
        ['/en/artists/y', 'ficha-artista'],
        ['/es/productions/x', 'ficha-producao'],
        ['/ja/blog/um-post', 'artigo'],
        ['/en/groups', 'listagem-grupos'],
        ['/entrar', 'conta'],
    ])('%s -> %s', (caminho, tipo) => {
        expect(tipoDePagina(caminho)).toBe(tipo)
    })
})
