import { describe, it, expect } from 'vitest'
import { assinaturaDoIp, signedClientIpHeaders } from './signedClientIp'

describe('signedClientIpHeaders', () => {
    it('assina ip e instante com o segredo', () => {
        const h = signedClientIpHeaders('203.0.113.7', 'segredo-de-teste', 1_700_000_000_000)
        expect(h['X-OC-Client-IP']).toBe('203.0.113.7')
        expect(h['X-OC-Client-IP-Ts']).toBe('1700000000')
        expect(h['X-OC-Client-IP-Sig']).toBe(assinaturaDoIp('203.0.113.7', '1700000000', 'segredo-de-teste'))
    })

    // Vetor fixo: o PHP (oc_client_ip_assinado) precisa produzir exatamente isto.
    it('bate com o vetor que o lado PHP confere', () => {
        expect(assinaturaDoIp('203.0.113.7', '1700000000', 'segredo-de-teste')).toBe(
            '26bb654b2a2ebf6f234fade12693addabb0bdfa60c47acc7792f3f5c751111e6',
        )
    })

    it('muda quando o IP, o instante ou o segredo mudam', () => {
        const base = assinaturaDoIp('203.0.113.7', '1700000000', 's')
        expect(assinaturaDoIp('203.0.113.8', '1700000000', 's')).not.toBe(base)
        expect(assinaturaDoIp('203.0.113.7', '1700000001', 's')).not.toBe(base)
        expect(assinaturaDoIp('203.0.113.7', '1700000000', 't')).not.toBe(base)
    })

    it('sem IP ou sem segredo não inventa cabeçalho', () => {
        expect(signedClientIpHeaders(null, 's')).toEqual({})
        expect(signedClientIpHeaders('203.0.113.7', undefined)).toEqual({})
        expect(signedClientIpHeaders('203.0.113.7', '')).toEqual({})
    })
})
