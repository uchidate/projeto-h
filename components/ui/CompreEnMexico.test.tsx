// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { CompreEnMexico } from './CompreEnMexico'

vi.mock('@/lib/analytics', () => ({ trackProductClick: vi.fn() }))

function fuso(tz: string) { vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ timeZone: tz } as Intl.ResolvedDateTimeFormatOptions) }

afterEach(() => { cleanup(); vi.restoreAllMocks() })

describe('CompreEnMexico', () => {
    it('em espanhol e no México mostra os 12 links de afiliado com aviso', async () => {
        fuso('America/Mexico_City')
        render(<CompreEnMexico locale="es" contexto="artista:x:mx" />)
        expect(await screen.findAllByRole('link')).toHaveLength(12)
        expect(screen.getByText(/Enlaces de afiliado/)).toBeTruthy()
        for (const a of screen.getAllByRole('link')) expect(a.getAttribute('rel')).toContain('sponsored')
    })
    it('fora do México não mostra nada', () => {
        fuso('America/Sao_Paulo')
        const { container } = render(<CompreEnMexico locale="es" contexto="x" />)
        expect(container.innerHTML).toBe('')
    })
    it('em outro idioma não mostra nada, mesmo no México', () => {
        fuso('America/Mexico_City')
        const { container } = render(<CompreEnMexico locale="en" contexto="x" />)
        expect(container.innerHTML).toBe('')
    })
})
