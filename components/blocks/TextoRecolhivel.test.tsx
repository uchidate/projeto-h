// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next-intl', () => ({ useTranslations: () => (k: string) => k }))

import { TextoRecolhivel } from './TextoRecolhivel'

describe('TextoRecolhivel — contrato do bloco', () => {
    it('mostra o conteúdo inteiro no HTML (nada some do SSR)', () => {
        render(<TextoRecolhivel><p>Texto longo da biografia.</p></TextoRecolhivel>)
        expect(screen.getByText('Texto longo da biografia.')).toBeInTheDocument()
    })

    it('sem transbordar, não mostra o botão de continuar lendo', () => {
        render(<TextoRecolhivel label="Continuar lendo"><p>Curto.</p></TextoRecolhivel>)
        expect(screen.queryByRole('button')).toBeNull()
    })
})
