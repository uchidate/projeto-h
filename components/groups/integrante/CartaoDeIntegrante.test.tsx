// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { WPArtist } from '@/lib/wordpress/types'
import { CartaoDeIntegrante } from './CartaoDeIntegrante'

vi.mock('@/components/i18n/LocalizedLink', () => ({
    default: ({ href, children, ...r }: { href: string; children: React.ReactNode }) => <a href={href} {...r}>{children}</a>,
}))
vi.mock('next/image', () => ({ default: (p: { alt: string }) => <span data-img={p.alt} /> }))

const membro = { id: 1, slug: 'jisoo', title: { rendered: 'Jisoo' }, acf: { name_hangul: '지수' } } as unknown as WPArtist

describe('CartaoDeIntegrante', () => {
    it('ficha: nome, hangul, meta na cor do grupo e ação fora do link', () => {
        render(<ul><CartaoDeIntegrante variante="ficha" membro={membro} accent="#f0f" meta="Vocal · 30 anos" acao={<button>ver</button>} /></ul>)
        expect(screen.getByText('Jisoo')).toBeTruthy()
        expect(screen.getByText('지수')).toBeTruthy()
        expect(screen.getByText('Vocal · 30 anos')).toBeTruthy()
        expect(screen.getByRole('link').getAttribute('href')).toBe('/artists/jisoo')
        expect(screen.getByRole('link').contains(screen.getByText('ver'))).toBe(false)
    })
    it('formação: ex fica esmaecido com o rótulo da situação', () => {
        const { container } = render(<ul><CartaoDeIntegrante variante="formacao" membro={membro} ex accent="#f0f" rotulo="Ex-integrante" /></ul>)
        expect(screen.getByText('Ex-integrante')).toBeTruthy()
        expect(container.querySelector('li')!.className).toContain('opacity-60')
    })
})
