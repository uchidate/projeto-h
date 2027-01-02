// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'

// As páginas institucionais só montam texto de `institucional.*`: a chave faz as vezes do texto.
vi.mock('next-intl/server', () => ({
    getTranslations: async ({ namespace }: { namespace: string }) => {
        const t = (chave: string) => `${namespace}.${chave}`
        t.rich = (chave: string, mapa: Record<string, (c: ReactNode) => ReactNode>) => (
            <>{`${namespace}.${chave}`}{Object.entries(mapa).filter(([nome]) => nome !== 'b').map(([nome, fn]) => <span key={nome}>{fn(nome)}</span>)}</>
        )
        return t
    },
}))

import { AboutPage } from './AboutPage'
import { ContactPage } from './ContactPage'
import { CorrectionsPage } from './CorrectionsPage'
import { EditorialStandardsPage } from './EditorialStandardsPage'
import { EthicsPage } from './EthicsPage'
import { CONTACT_EMAIL } from '@/lib/constants/identidade.mjs'

afterEach(cleanup)

const h2 = () => screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)

describe('páginas de texto institucionais', () => {
    it('Sobre: título, 3 seções, lista de 4 itens e links internos no idioma', async () => {
        render(await AboutPage({ locale: 'pt' }))
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('institucional.about.title')
        expect(h2()).toEqual(['institucional.about.findTitle', 'institucional.about.transparencyTitle', 'institucional.about.contactTitle'])
        expect(screen.getAllByRole('listitem')).toHaveLength(4)
        const hrefs = screen.getAllByRole('link').map(a => a.getAttribute('href'))
        expect(hrefs.length).toBeGreaterThanOrEqual(4)
        expect(hrefs.every(h => h?.startsWith('/'))).toBe(true)
    })

    it('Sobre em inglês usa endereços do idioma', async () => {
        render(await AboutPage({ locale: 'en' }))
        expect(screen.getAllByRole('link').every(a => a.getAttribute('href')?.startsWith('/en'))).toBe(true)
    })

    it('Correções: 3 seções e 4 passos', async () => {
        render(await CorrectionsPage({ locale: 'pt' }))
        expect(h2()).toHaveLength(3)
        expect(screen.getAllByRole('listitem')).toHaveLength(4)
    })

    it('Padrões editoriais: 5 seções, com a de correções linkando a página de correções', async () => {
        render(await EditorialStandardsPage({ locale: 'pt' }))
        expect(h2()).toHaveLength(5)
        expect(screen.getAllByRole('link').length).toBeGreaterThan(0)
    })

    it('Ética: 3 seções e 4 itens de precisão, sem link', async () => {
        render(await EthicsPage({ locale: 'pt' }))
        expect(h2()).toHaveLength(3)
        expect(screen.getAllByRole('listitem')).toHaveLength(4)
        expect(screen.queryAllByRole('link')).toHaveLength(0)
    })

    it('Contato: formulário que abre o e-mail do site, com assunto e mensagem obrigatórios', async () => {
        const { container } = render(await ContactPage({ locale: 'pt' }))
        const form = container.querySelector('form')!
        expect(form.getAttribute('action')).toBe(`mailto:${CONTACT_EMAIL}`)
        expect(form.getAttribute('method')?.toLowerCase()).toBe('get')
        expect(container.querySelector('input[name="subject"]')).toBeRequired()
        expect(container.querySelector('textarea[name="body"]')).toBeRequired()
        expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
        expect(screen.getByLabelText('institucional.contact.subjectLabel')).toBeInTheDocument()
    })
})
