// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { ListaDeShows } from './ProximosShows'

vi.mock('@/components/i18n/LocalizedLink', () => ({ default: ({ href, children, ...p }: { href: string; children: React.ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock('next-intl/server', () => ({ getTranslations: vi.fn() }))

const t = (chave: string) => ({ upcomingShows: 'Próximos shows', readArticle: 'Ler a matéria', seeFullAgenda: 'Ver a agenda completa', source: 'fonte' } as Record<string, string>)[chave] ?? chave
const e = (id: number, materia?: string) => ({ id, grupoId: 1, inicio: `2099-01-0${id}`, fim: `2099-01-0${id}`, cidade: 'Seul', local: '', brasil: false, fonte: '', materia })

afterEach(cleanup)

describe('lista de shows com matéria', () => {
    it('liga cada data à matéria dela, menos à do próprio artigo', () => {
        render(<ListaDeShows eventos={[e(1, 'turne-a'), e(2, 'turne-b'), e(3)]} locale="pt" t={t} semMateria="turne-a" escolhidos />)
        const links = screen.getAllByRole('link', { name: 'Ler a matéria' })
        expect(links.map(l => l.getAttribute('href'))).toEqual(['/blog/turne-b'])
    })
    it('no artigo não reaproveita o id "shows" da ficha do grupo', () => {
        const { container } = render(<ListaDeShows eventos={[e(1)]} locale="pt" t={t} escolhidos />)
        expect(container.querySelector('#shows')).toBeNull()
        expect(container.querySelector('[data-bloco="artigo-shows"]')).not.toBeNull()
    })
})
