// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next-intl', () => ({
    useLocale: () => 'pt',
    useTranslations: () => (chave: string, valores?: Record<string, unknown>) => (valores ? `${chave}:${JSON.stringify(valores)}` : chave),
}))

import { ProductionElencoB } from './ProductionElencoB'
import type { WPArtist } from '@/lib/wordpress/types'

const ator = (id: number, nome: string, slug: string) => ({ id, slug, title: { rendered: nome }, featured_image_url: null }) as unknown as WPArtist
const elenco = Array.from({ length: 16 }, (_, i) => ator(i + 1, `Ator ${i + 1}`, `ator-${i + 1}`))

describe('ProductionElencoB', () => {
    it('uma só seção #elenco, medida, escondida no celular (lá o elenco fica no topo)', () => {
        const { container } = render(<ProductionElencoB title="Gatilho" cast={elenco} castRoles={new Map()} />)
        expect(container.querySelectorAll('#elenco')).toHaveLength(1)
        expect(container.querySelector('#elenco')).toHaveAttribute('data-bloco', 'ficha-producao-elenco')
        expect(container.querySelector('#elenco')!.className).toContain('max-lg:hidden')
        expect(container.querySelectorAll('ul')).toHaveLength(1)
        expect(container.querySelectorAll('li')).toHaveLength(12)
    })

    it('cada nome leva à ficha do artista e o papel aparece, uma vez só', () => {
        render(<ProductionElencoB title="Gatilho" cast={[ator(1, 'Kim Nam-gil', 'kim-nam-gil')]} castRoles={new Map([['kim-nam-gil', 'Lee Do']])} />)
        expect(screen.getByRole('link', { name: /Kim Nam-gil/ })).toHaveAttribute('href', '/pt/artists/kim-nam-gil')
        expect(screen.getAllByText('Lee Do')).toHaveLength(1)
    })

    it('sem elenco não renderiza nada', () => {
        const { container } = render(<ProductionElencoB title="Gatilho" cast={[]} castRoles={new Map()} />)
        expect(container).toBeEmptyDOMElement()
    })
})
