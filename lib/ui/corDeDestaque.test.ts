import { describe, expect, it } from 'vitest'
import { comDestaque } from './corDeDestaque'

describe('comDestaque', () => {
    it('devolve a cor como variável --ac', () => {
        expect(comDestaque('#ff5fa2')).toEqual({ '--ac': '#ff5fa2' })
    })
})
