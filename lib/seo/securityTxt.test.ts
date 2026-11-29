import { describe, expect, it } from 'vitest'
import { buildSecurityTxt } from './securityTxt'

describe('buildSecurityTxt', () => {
    const agora = new Date('2026-11-28T12:00:00Z')
    const txt = buildSecurityTxt({ contato: 'seguranca@exemplo.com', siteUrl: 'https://www.exemplo.com', agora })

    it('traz os campos obrigatórios da RFC 9116', () => {
        expect(txt).toMatch(/^Contact: mailto:seguranca@exemplo\.com$/m)
        expect(txt).toMatch(/^Expires: /m)
    })

    it('Expires fica um ano à frente', () => {
        expect(txt).toContain('Expires: 2027-11-28T12:00:00.000Z')
    })

    it('Canonical aponta para o próprio arquivo', () => {
        expect(txt).toContain('Canonical: https://www.exemplo.com/.well-known/security.txt')
    })
})
