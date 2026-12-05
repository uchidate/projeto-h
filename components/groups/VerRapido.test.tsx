// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { VerRapido } from './VerRapido'

vi.mock('@/components/i18n/LocalizedLink', () => ({ default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a> }))
vi.mock('next/image', () => ({
    // eslint-disable-next-line @next/next/no-img-element
    default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}))

const textos = { abrir: 'Ver rápido', idade: 'Idade', nascimento: 'Nascimento', noGrupo: 'No grupo', ficha: 'Ver ficha completa', fechar: 'Fechar' }
const membro = { slug: 'taesan', nome: 'Taesan', idade: '22 anos', posicao: null }

describe('VerRapido', () => {
    it('abre o cartão com o que há, leva à ficha e fecha com Esc', () => {
        render(<VerRapido membro={membro} textos={textos} className="b" />)
        expect(screen.queryByRole('dialog')).toBeNull()
        fireEvent.click(screen.getByRole('button', { name: 'Ver rápido: Taesan' }))
        expect(screen.getByRole('dialog', { name: 'Taesan' })).toBeTruthy()
        expect(screen.getByText('22 anos')).toBeTruthy()
        expect(screen.queryByText('No grupo')).toBeNull()
        expect(screen.getByRole('link', { name: /Ver ficha completa/ }).getAttribute('href')).toBe('/artists/taesan')
        fireEvent.keyDown(window, { key: 'Escape' })
        expect(screen.queryByRole('dialog')).toBeNull()
    })
})
