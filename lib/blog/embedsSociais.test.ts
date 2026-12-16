import { describe, expect, it } from 'vitest'
import { redeDoLink } from './embedsSociais'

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
