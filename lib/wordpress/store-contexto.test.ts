import { describe, expect, it } from 'vitest'
import { detectarTemas, escolherPorTema } from './store-contexto'
import type { StoreProduct } from './store'

function produto(id: number, titulo: string, category: string, extra: Partial<StoreProduct['acf']> = {}): StoreProduct {
    return {
        id, title: { rendered: titulo }, date_gmt: '2026-10-01T00:00:00',
        acf: {
            price: 'R$ 10,00', original_price: null, image_url: 'https://x/y.jpg', affiliate_url: 'https://x/a',
            store: 'mercadolivre', category, badge: null, rating: null, sold_count: null, featured: false,
            is_hidden: false, position: 50, related_group: null, related_artist: null, price_history: null, ...extra,
        },
    }
}

describe('detectarTemas', () => {
    it('reconhece beleza, culinária e música', () => {
        expect(detectarTemas('Rotina de skincare coreano')).toContain('beleza')
        expect(detectarTemas('Receita de tteokbokki')).toContain('culinaria')
        expect(detectarTemas('Comeback e novo álbum')).toContain('musica')
    })
    it('texto neutro não gera tema', () => {
        expect(detectarTemas('Entrevista exclusiva')).toEqual([])
    })
})

describe('escolherPorTema', () => {
    const catalogo = [
        produto(1, 'Sérum Medicube Collagen', 'kbeauty'),
        produto(2, 'Creme Anua Heartleaf', 'kbeauty'),
        produto(3, 'Photocard Guerreiras Do Kpop', 'photocard'),
        produto(4, 'Lightstick BTS Army Bomb', 'lightstick'),
        produto(5, 'Sem imagem Medicube', 'kbeauty', { image_url: null }),
        produto(6, 'Escondido Medicube', 'kbeauty', { is_hidden: true }),
    ]
    it('tema de beleza prioriza kbeauty e ignora sem imagem ou escondido', () => {
        const ids = escolherPorTema(catalogo, { texto: 'Guia de skincare coreano' }).map(p => p.id)
        expect(ids).toEqual(expect.arrayContaining([1, 2]))
        expect(ids).not.toContain(5)
        expect(ids).not.toContain(6)
        expect(ids).not.toContain(3)
    })
    it('palavra do título do produto no texto da página vence o tema', () => {
        const ids = escolherPorTema(catalogo, { texto: 'Guerreiras do Kpop: tudo sobre o filme' }).map(p => p.id)
        expect(ids[0]).toBe(3)
    })
    it('sem sinal nenhum devolve vazio', () => {
        expect(escolherPorTema(catalogo, { texto: 'Entrevista exclusiva' })).toEqual([])
    })
    it('tema drama traz produtos da categoria kdrama', () => {
        const kdrama = [produto(200, 'Jogo de dados', 'kdrama'), produto(201, 'Creme', 'kbeauty')]
        expect(escolherPorTema(kdrama, { temas: ['drama'] }).map(p => p.id)).toContain(200)
    })
    it('tema drama não puxa photocard nem roupa de grupo só pela categoria', () => {
        const lista = [
            produto(300, 'Photocard Stray Kids Karma', 'photocard'),
            produto(301, 'Moletom BTS World Tour', 'clothing'),
            produto(302, 'Lamen Shin Ramyun Nongshim', 'snacks'),
            produto(303, 'Kit Pepero Lotte', 'alimenta'),
        ]
        const ids = escolherPorTema(lista, { temas: ['drama'] }).map(p => p.id)
        expect(ids).toEqual(expect.arrayContaining([302, 303]))
        expect(ids).not.toContain(300)
        expect(ids).not.toContain(301)
    })
    it('drama ainda traz produto do grupo quando o título dele aparece na página', () => {
        const lista = [produto(310, 'Photocard Stray Kids Karma', 'photocard'), produto(311, 'Lamen Shin', 'snacks')]
        const ids = escolherPorTema(lista, { temas: ['drama'], texto: 'Elenco com Stray Kids' }).map(p => p.id)
        expect(ids).toContain(310)
    })
    it('vários temas limitam por categoria', () => {
        const muitos = Array.from({ length: 10 }, (_, i) => produto(100 + i, `Item ${i}`, 'kbeauty'))
        const ids = escolherPorTema(muitos, { temas: ['drama'], maxPorCategoria: 3 })
        expect(ids).toHaveLength(3)
    })
})

describe('ficha de empresa/comida (texto = nome, sem tema)', () => {
    const lista = [
        produto(1, 'Choco Pie Lotte 336g', 'snacks'),
        produto(2, 'Pelúcia BT21', 'kpop_album'),
    ]
    it('marca no nome traz só o produto da marca', () => {
        expect(escolherPorTema(lista, { texto: 'Lotte Group' }).map(p => p.id)).toEqual([1])
    })
    it('marca sem produto na loja não ganha prateleira alheia', () => {
        expect(escolherPorTema(lista, { texto: 'Hyundai Motor' })).toEqual([])
    })
})

describe('escolherPorTema com título', () => {
    it('palavra do título pesa mais que menção no resumo: o produto do assunto vem antes da marca solta', () => {
        const catalogo = [
            produto(1, 'Marca Luma sérum de olhos', 'kbeauty'),
            produto(2, 'Outra marca protetor solar leve', 'kbeauty'),
        ]
        const texto = 'Protetor solar coreano: guia Marca Luma resumo'
        const sem = escolherPorTema(catalogo, { texto }).map(p => p.id)
        const com = escolherPorTema(catalogo, { texto, titulo: 'Protetor solar coreano' }).map(p => p.id)
        expect(com[0]).toBe(2)
        expect(sem).toHaveLength(2)
    })
})

describe('escolherPorTema: tipo de produto pesa mais que a marca', () => {
    it('guia de protetor solar de uma marca põe protetores de outras marcas antes de sérum da própria marca', () => {
        const catalogo = [
            produto(1, 'Marca Luma sérum de olhos', 'kbeauty'),
            produto(2, 'Marca Luma protetor solar leve', 'kbeauty'),
            produto(3, 'Outra Praia protetor solar gel', 'kbeauty'),
        ]
        const r = escolherPorTema(catalogo, { texto: 'Marca Luma protetor solar guia', titulo: 'Marca Luma protetor solar' }).map(p => p.id)
        expect(r).toEqual([2, 3, 1])
    })
})
