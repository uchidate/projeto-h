import { describe, expect, it } from 'vitest'
import { formatarNota } from './nota'

describe('formatarNota', () => {
    it('usa vírgula em português e ponto em inglês, com uma casa', () => {
        expect(formatarNota(8.3)).toBe('8,3')
        expect(formatarNota('8.34', 'pt')).toBe('8,3')
        expect(formatarNota(8, 'en')).toBe('8.0')
    })
})
