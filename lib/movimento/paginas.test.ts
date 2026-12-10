import { describe, expect, it } from 'vitest'
import { doramasDaPagina, lerIndice, lerPagina, ordemDeCarga, usaRecorte, type PaginaEmMovimento } from './paginas'

const trecho = { de: 0.1, ate: 0.2 }
const valida: PaginaEmMovimento = {
    tipo: 'artist', slug: 'alguem', nome: 'Alguém', palavra: 'ALGUÉM', imagens: 'https://exemplo.com/alguem',
    quadros: { total: 2, centros: [0.5, 0.5], cortes: [] },
    palcos: [{ ...trecho, cores: ['#000', '#fff'], palavra: 'X' }],
    legendas: [{ ...trecho, olho: '2020', titulo: 'Estreia' }],
    creditos: [{ texto: 'Vídeo', fonte: 'https://exemplo.com/v', licenca: 'CC BY 3.0', licencaUrl: 'https://exemplo.com/l' }],
}

describe('páginas em movimento', () => {
    it('aceita uma receita completa', () => {
        expect(lerPagina(valida)).toEqual(valida)
    })

    it.each([
        ['vazia', null],
        ['sem crédito', { ...valida, creditos: [] }],
        ['quadros incoerentes', { ...valida, quadros: { total: 3, centros: [0.5], cortes: [] } }],
        ['tempo invertido', { ...valida, legendas: [{ de: 0.5, ate: 0.4, titulo: 'x' }] }],
        ['link que não é https', { ...valida, creditos: [{ ...valida.creditos[0], fonte: 'javascript:alert(1)' }] }],
        ['grupo sem trechos', { ...valida, tipo: 'group' }],
    ])('recusa receita %s', (_, dado) => {
        expect(lerPagina(dado)).toBeNull()
    })

    const tema = {
        tipo: 'tema', slug: 'assunto', nome: 'Um assunto', creditos: [],
        blocos: [{ tipo: 'texto', titulo: 'O que houve', paragrafos: ['Um fato.'] }, { tipo: 'anuncio' }],
        fontes: [{ texto: 'Fonte', url: 'https://exemplo.com/f' }],
    }

    it('aceita tema sem vídeo, e com vídeo quando há quadros e crédito', () => {
        expect(lerPagina(tema)).toEqual(tema)
        const comVideo = { ...valida, ...tema, creditos: valida.creditos, blocos: [{ tipo: 'video', de: 0, ate: 1 }] }
        expect(lerPagina(comVideo)).toEqual(comVideo)
    })

    it.each([
        ['sem fonte', { ...tema, fontes: [] }],
        ['sem blocos', { ...tema, blocos: [] }],
        ['com link para fora no texto', { ...tema, blocos: [{ tipo: 'texto', titulo: 'a', paragrafos: ['b'], links: [{ texto: 'c', href: '//outro.com' }] }] }],
        ['com bloco desconhecido', { ...tema, blocos: [{ tipo: 'html' }] }],
        ['com frase sem fonte', { ...tema, blocos: [{ tipo: 'frase', texto: 'a', autor: 'b' }] }],
        ['com vídeo sem quadros', { ...tema, blocos: [{ tipo: 'video', de: 0, ate: 1 }] }],
    ])('recusa tema %s', (_, dado) => {
        expect(lerPagina(dado)).toBeNull()
    })

    it('aceita os blocos de dorama e junta os doramas citados sem repetir', () => {
        const blocos = [
            { tipo: 'dorama' as const, slug: 'goblin', olho: 'a', titulo: 'b', texto: 'c' },
            { tipo: 'humor' as const, titulo: 'x', opcoes: [{ emoji: '😭', rotulo: 'Chorar', porque: 'y', slug: 'herdeiros' }] },
            { tipo: 'maratona' as const, titulo: 'x', doramas: ['goblin', 'herdeiros'] },
        ]
        expect(lerPagina({ ...tema, blocos })).not.toBeNull()
        expect(doramasDaPagina(blocos)).toEqual(['goblin', 'herdeiros'])
        expect(lerPagina({ ...tema, blocos: [{ ...blocos[0], slug: '../x' }] })).toBeNull()
    })

    it('aceita a abertura de capítulo no vídeo, completa', () => {
        const capitulo = { nome: 'X', chamada: 'y', obra: '2016 · Z', retrato: 3 }
        const video = { tipo: 'video' as const, de: 0, ate: 0.5, capitulo }
        const comVideo = { ...valida, ...tema, creditos: valida.creditos }
        expect(lerPagina({ ...comVideo, blocos: [video] })).not.toBeNull()
        expect(lerPagina({ ...comVideo, blocos: [{ ...video, capitulo: { ...capitulo, retrato: 0 } }] })).toBeNull()
    })

    it('no teste, toda opção precisa levar a um resultado que existe', () => {
        const comVideo = { ...valida, ...tema, creditos: valida.creditos }
        const teste = { tipo: 'teste' as const, titulo: 'x', perguntas: [{ texto: 'y', opcoes: [{ rotulo: 'z', vale: 'a' }] }], resultados: [{ chave: 'a', quadro: 1, nome: 'A', texto: 't', slug: 'goblin' }] }
        expect(lerPagina({ ...comVideo, blocos: [teste] })).not.toBeNull()
        expect(doramasDaPagina([teste])).toEqual(['goblin'])
        expect(lerPagina({ ...comVideo, blocos: [{ ...teste, perguntas: [{ texto: 'y', opcoes: [{ rotulo: 'z', vale: 'b' }] }] }] })).toBeNull()
    })

    it('no palco, só aceita clipe com identificador do YouTube', () => {
        const comVideo = { ...valida, ...tema, creditos: valida.creditos }
        const palco = { tipo: 'palco', grupo: 'EXO', quadro: 1, texto: 'x', href: '/groups/exo', musicas: [{ titulo: 'Growl', ano: '2013', youtube: 'I3dezFzsNss' }] }
        expect(lerPagina({ ...comVideo, blocos: [palco] })).not.toBeNull()
        expect(lerPagina({ ...comVideo, blocos: [{ ...palco, musicas: [{ ...palco.musicas[0], youtube: 'https://x' }] }] })).toBeNull()
        expect(lerPagina({ ...comVideo, blocos: [{ ...palco, href: 'https://fora.com' }] })).toBeNull()
    })

    it('do índice, fica só o que está completo', () => {
        const bom = { tipo: 'group', slug: 'x', nome: 'X', capa: 'https://exemplo.com/c.webp' }
        expect(lerIndice([bom, { slug: 'y' }, null])).toEqual([bom])
        expect(lerIndice('erro')).toEqual([])
    })

    it('baixa recorte só na abertura e nos palcos', () => {
        const palcos = [{ de: 0.5, ate: 0.6, cores: ['#000', '#fff'] as [string, string], palavra: 'X' }]
        expect(usaRecorte(0, palcos)).toBe(true)
        expect(usaRecorte(0.3, palcos)).toBe(false)
        expect(usaRecorte(0.55, palcos)).toBe(true)
    })

    it('no celular baixa metade dos quadros; em tela larga, todos, sem repetir', () => {
        const celular = ordemDeCarga(101, false)
        const largo = ordemDeCarga(101, true)
        expect(celular.inicial.length + celular.resto.length).toBe(51)
        expect(new Set([...largo.inicial, ...largo.resto]).size).toBe(101)
        expect(largo.inicial.length + largo.resto.length).toBe(101)
    })
})
