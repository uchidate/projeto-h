import { describe, expect, it } from 'vitest'
import { ehMexico, SHOPEE_MX_LINKS } from './shopeeMx'

describe('ehMexico', () => {
    it('reconhece fuso do México', () => { expect(ehMexico('America/Mexico_City')).toBe(true); expect(ehMexico('America/Tijuana')).toBe(true) })
    it('reconhece idioma es-MX mesmo sem fuso do país', () => { expect(ehMexico('Europe/Madrid', ['es-MX'])).toBe(true) })
    it('não confunde com outros países', () => {
        expect(ehMexico('America/Sao_Paulo', ['pt-BR'])).toBe(false)
        expect(ehMexico('America/Bogota', ['es-CO'])).toBe(false)
        expect(ehMexico(undefined, [])).toBe(false)
    })
})

describe('SHOPEE_MX_LINKS', () => {
    it('tem 12 links curtos da Shopee México, com sub id alfanumérico e único', () => {
        expect(SHOPEE_MX_LINKS).toHaveLength(12)
        for (const l of SHOPEE_MX_LINKS) { expect(l.url).toMatch(/^https:\/\/s\.shopee\.com\.mx\/[A-Za-z0-9]+$/); expect(l.sub).toMatch(/^[a-z0-9]+$/) }
        expect(new Set(SHOPEE_MX_LINKS.map((l) => l.sub)).size).toBe(12)
    })
})
