import { describe, expect, it } from 'vitest'
import { ITENS_AMAZON, itensParaFicha, itensPorCategoria } from './itens'
import { TEXTO_DA_CATEGORIA } from './textos'
import { linkDaAmazon, linkDoItem, regiaoPeloFuso } from './regiao'

describe('regiaoPeloFuso', () => {
    it('Brasil e fuso ausente não mostram o bloco', () => {
        expect(regiaoPeloFuso('America/Sao_Paulo')).toBeNull()
        expect(regiaoPeloFuso('America/Manaus')).toBeNull()
        expect(regiaoPeloFuso('')).toBeNull()
        expect(regiaoPeloFuso(undefined)).toBeNull()
    })
    it('Reino Unido usa a loja britânica; o resto usa a dos EUA', () => {
        expect(regiaoPeloFuso('Europe/London')).toBe('uk')
        expect(regiaoPeloFuso('America/New_York')).toBe('us')
        expect(regiaoPeloFuso('Asia/Tokyo')).toBe('us')
    })
})

describe('linkDaAmazon', () => {
    it('leva o ID de rastreamento da região', () => {
        expect(linkDaAmazon('us', 'COSRX Snail Mucin 96 essence')).toBe('https://www.amazon.com/s?k=COSRX+Snail+Mucin+96+essence&tag=hallyuhub-20')
        expect(linkDaAmazon('uk', 'Pachinko')).toBe('https://www.amazon.co.uk/s?k=Pachinko&tag=hallyuhub-21')
    })
})

describe('linkDoItem', () => {
    it('nos EUA, com ASIN, vai direto ao produto com o ID de rastreamento', () => {
        expect(linkDoItem('us', 'COSRX', 'B00PBX3L7K')).toBe('https://www.amazon.com/dp/B00PBX3L7K?tag=hallyuhub-20')
    })
    it('no Reino Unido, com ASIN do Reino Unido, vai direto ao produto', () => {
        expect(linkDoItem('uk', 'COSRX', 'B00PBX3L7K')).toBe('https://www.amazon.co.uk/dp/B00PBX3L7K?tag=hallyuhub-21')
    })
    it('sem ASIN da região usa a busca', () => {
        expect(linkDoItem('us', 'Pachinko')).toBe(linkDaAmazon('us', 'Pachinko'))
        expect(linkDoItem('uk', 'Pachinko')).toBe(linkDaAmazon('uk', 'Pachinko'))
    })
    it('todo ASIN da lista tem 10 caracteres', () => {
        for (const i of ITENS_AMAZON) for (const a of [i.asin, i.asinUk]) if (a) expect(a).toMatch(/^[A-Z0-9]{10}$/)
    })
})

describe('itensParaFicha', () => {
    it('ids são únicos', () => {
        expect(new Set(ITENS_AMAZON.map((i) => i.id)).size).toBe(ITENS_AMAZON.length)
    })
    it('grupo com lightstick próprio mostra o dele primeiro', () => {
        expect(itensParaFicha('grupo', 'bts')[0].nome).toContain('BTS')
        expect(itensParaFicha('grupo', 'blackpink')[0].nome).toContain('BLACKPINK')
    })
    it('não mostra lightstick de outro grupo', () => {
        const nomes = itensParaFicha('grupo', 'bts', 10).map((i) => i.nome)
        expect(nomes.filter((n) => /official light stick/i.test(n))).toEqual(['BTS official light stick (Army Bomb)'])
    })
    it('obra traz itens de obra e a ordem é estável por slug', () => {
        const a = itensParaFicha('producao', 'squid-game')
        expect(a.length).toBe(6)
        expect(a.every((i) => i.fichas.includes('producao'))).toBe(true)
        expect(itensParaFicha('producao', 'squid-game')).toEqual(a)
    })
    it('itensPorCategoria reúne todos os itens, sem repetir nem perder nenhum', () => {
        const grupos = itensPorCategoria()
        expect(grupos.flatMap((g) => g.itens)).toHaveLength(ITENS_AMAZON.length)
        expect(new Set(grupos.map((g) => g.categoria)).size).toBe(grupos.length)
        expect(grupos[0].categoria).toBe('Light stick')
    })
    it('toda categoria da loja tem texto próprio, sem sobrar texto de categoria que não existe', () => {
        const categorias = itensPorCategoria().map((g) => g.categoria).sort()
        expect(Object.keys(TEXTO_DA_CATEGORIA).sort()).toEqual(categorias)
        for (const t of Object.values(TEXTO_DA_CATEGORIA)) expect(t.length).toBeGreaterThan(150)
    })
    it('grupo novo mostra o light stick e o álbum dele antes dos itens gerais', () => {
        const nomes = itensParaFicha('grupo', 'aespa', 2).map((i) => i.nome)
        expect(nomes).toEqual(['aespa official light stick', 'aespa albums'])
    })
    it('todos os tipos de ficha têm itens', () => {
        for (const tipo of ['artista', 'grupo', 'producao'] as const) expect(itensParaFicha(tipo, 'x').length).toBeGreaterThan(0)
    })
})
