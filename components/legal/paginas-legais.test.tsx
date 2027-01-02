// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'

vi.mock('@/components/consent/ConsentPreferences', () => ({ ConsentPreferences: () => <div data-testid="preferencias" /> }))

import Privacidade, { metadata as metaPrivacidade } from './PrivacidadePagina'
import Termos, { metadata as metaTermos } from './TermosPagina'

afterEach(cleanup)

describe('Termos de Uso', () => {
    it('metadados: título e canonical em /termos', () => {
        expect(metaTermos.title).toBe('Termos de Uso')
        expect(String(metaTermos.alternates?.canonical)).toContain('/termos')
    })

    it('mostra a data da última atualização e as 4 seções numeradas', () => {
        render(<Termos />)
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Termos de Uso')
        expect(screen.getByText(/Última atualização/)).toBeInTheDocument()
        expect(screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent?.charAt(0))).toEqual(['1', '2', '3', '4'])
    })

    it('leva ao formulário de contato', () => {
        render(<Termos />)
        expect(screen.getByRole('link', { name: /formulário de contato/ })).toHaveAttribute('href', '/pt/contato')
    })
})

describe('Política de Privacidade', () => {
    it('metadados: título e canonical em /privacidade', () => {
        expect(metaPrivacidade.title).toBe('Política de Privacidade')
        expect(String(metaPrivacidade.alternates?.canonical)).toContain('/privacidade')
    })

    it('mostra a data, as 5 seções e o painel de preferências de cookies', () => {
        render(<Privacidade />)
        expect(screen.getByText(/Última atualização/)).toBeInTheDocument()
        expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(5)
        expect(screen.getByTestId('preferencias')).toBeInTheDocument()
    })

    it('cita a LGPD na seção de direitos', () => {
        render(<Privacidade />)
        expect(screen.getByRole('heading', { name: /Seus direitos \(LGPD\)/ })).toBeInTheDocument()
    })
})
