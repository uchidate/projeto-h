import { describe, expect, it } from 'vitest'
import { codigoDoReel, redeDoLink, urlDoEmbedDoReel } from './embedsSociais'

describe('redeDoLink', () => {
    it('reconhece post de cada rede', () => {
        expect(redeDoLink('https://x.com/jype_official/status/123456')).toBe('x')
        expect(redeDoLink('https://twitter.com/a/status/9')).toBe('x')
        expect(redeDoLink('https://www.instagram.com/p/Abc_12-x/')).toBe('instagram')
        expect(redeDoLink('https://www.instagram.com/reel/Abc123/')).toBe('instagram')
        expect(redeDoLink('https://www.tiktok.com/@user/video/7300000000000')).toBe('tiktok')
    })

    it('recusa perfil, outro domínio e http', () => {
        expect(redeDoLink('https://x.com/jype_official')).toBeNull()
        expect(redeDoLink('https://www.instagram.com/iuiuiu/')).toBeNull()
        expect(redeDoLink('https://evil.com/p/abc')).toBeNull()
        expect(redeDoLink('http://x.com/a/status/1')).toBeNull()
        expect(redeDoLink('x.com/a/status/1')).toBeNull()
    })
})

describe('codigoDoReel', () => {
    it('devolve o código só de Reel do Instagram', () => {
        expect(codigoDoReel('https://www.instagram.com/reel/DZKjR2sB8q2/')).toBe('DZKjR2sB8q2')
        expect(codigoDoReel('https://instagram.com/reel/Abc_12-x/?igsh=1')).toBe('Abc_12-x')
    })

    it('ignora post comum, outro domínio e link inválido', () => {
        expect(codigoDoReel('https://www.instagram.com/p/Abc123/')).toBeNull()
        expect(codigoDoReel('https://evil.com/reel/Abc123/')).toBeNull()
        expect(codigoDoReel('http://www.instagram.com/reel/Abc123/')).toBeNull()
        expect(codigoDoReel('não é url')).toBeNull()
    })

    it('monta o endereço do embed', () => {
        expect(urlDoEmbedDoReel('Abc123')).toBe('https://www.instagram.com/reel/Abc123/embed/')
    })
})
