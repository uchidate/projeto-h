// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BlogSuggestedNext, rotuloDaProxima } from './BlogSuggestedNext'
import type { WPPost } from '@/lib/wordpress/types'

function post(overrides: Partial<WPPost> = {}): WPPost {
    return {
        id: 1,
        slug: 'meu-post',
        title: { rendered: 'Meu Post Sugerido' },
        date: '2026-01-01T00:00:00',
        content: { rendered: '<p>' + 'palavra '.repeat(400) + '</p>' },
        featured_image_url: null,
        _embedded: undefined,
        acf: {},
        ...overrides,
    } as unknown as WPPost
}

describe('BlogSuggestedNext', () => {
    describe('pula o que o visitante ja leu', () => {
        beforeEach(() => {
            window.localStorage.clear()
        })

        it('escolhe o primeiro candidato ainda nao lido', async () => {
            window.localStorage.setItem('hh-lidos-v1', JSON.stringify(['ja-lido']))
            render(
                <BlogSuggestedNext
                    candidatos={[
                        post({ slug: 'ja-lido', title: { rendered: 'Ja Lido' } }),
                        post({ id: 2, slug: 'ainda-nao', title: { rendered: 'Ainda Nao' } }),
                    ]}
                />,
            )
            // A troca acontece num efeito, depois da montagem: escolher no
            // primeiro render quebraria a hidratacao, porque o servidor nao sabe
            // o que este visitante leu.
            expect(await screen.findAllByText('Ainda Nao')).not.toHaveLength(0)
        })

        it('mantem o mais relevante quando todos ja foram lidos', async () => {
            window.localStorage.setItem('hh-lidos-v1', JSON.stringify(['a', 'b']))
            render(
                <BlogSuggestedNext
                    candidatos={[
                        post({ slug: 'a', title: { rendered: 'Primeiro' } }),
                        post({ id: 2, slug: 'b', title: { rendered: 'Segundo' } }),
                    ]}
                />,
            )
            // Sugerir algo conhecido e melhor que sumir com o bloco, que tiraria
            // a unica saida no fim do artigo.
            expect(await screen.findAllByText('Primeiro')).not.toHaveLength(0)
        })
    })

    it('o rótulo só cita o grupo quando as duas matérias o têm', () => {
        const ateez = { related_entities: { groups: [{ id: 1, name: 'ATEEZ', slug: 'ateez', image: null }] } } as Partial<WPPost>
        const outro = { related_entities: { groups: [{ id: 2, name: 'TWS', slug: 'tws', image: null }] }, tags: [9] } as Partial<WPPost>
        expect(rotuloDaProxima(post(ateez), post(ateez))).toBe('Próxima sobre ATEEZ')
        expect(rotuloDaProxima(post(outro), post({ ...ateez, tags: [9] }))).toBe('Sobre o mesmo assunto')
        expect(rotuloDaProxima(post(outro), post(ateez))).toBe('Para ler em seguida')
    })

    it('sem tempo de leitura nem texto, mostra a data e não inventa minutos', () => {
        render(<BlogSuggestedNext candidatos={[post({ content: undefined as never })]} />)
        expect(screen.queryByText(/min de leitura/)).not.toBeInTheDocument()
    })

    it('mostra o título do post sugerido', () => {
        render(<BlogSuggestedNext candidatos={[post()]} />)
        expect(screen.getAllByText('Meu Post Sugerido').length).toBeGreaterThan(0)
    })

    it('linka pro /blog/{slug}', () => {
        render(<BlogSuggestedNext candidatos={[post()]} />)
        expect(screen.getAllByRole('link')[0]).toHaveAttribute('href', '/pt/blog/meu-post')
    })

    it('usa reading_time do ACF quando presente, ignorando o cálculo automático', () => {
        render(<BlogSuggestedNext candidatos={[post({ acf: { reading_time: 7 } })]} />)
        expect(screen.getAllByText(/7 min/).length).toBeGreaterThan(0)
    })

    it('calcula o tempo de leitura automaticamente quando não há reading_time no ACF', () => {
        render(<BlogSuggestedNext candidatos={[post()]} />)
        expect(screen.getAllByText(/\d+ min/).length).toBeGreaterThan(0)
    })

    const rolar = (inicio: number, cartao: number) => {
        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
            return { top: this.tagName === 'ARTICLE' ? inicio : cartao } as DOMRect
        })
        fireEvent.scroll(window)
    }
    const montar = () => render(<article><BlogSuggestedNext candidatos={[post()]} /></article>)
    const flutuante = () => screen.queryByRole('complementary')

    it('não flutua no começo da leitura', () => {
        window.sessionStorage.clear()
        montar()
        rolar(-200, 5000)
        expect(flutuante()).not.toBeInTheDocument()
    })

    it('flutua com a maior parte lida e some quando o cartão do fim aparece', () => {
        window.sessionStorage.clear()
        montar()
        rolar(-3000, 1500)
        expect(flutuante()).toBeInTheDocument()
        rolar(-4500, 300)
        expect(flutuante()).not.toBeInTheDocument()
    })

    it('quem fecha não vê o flutuante de novo na visita; o cartão do texto fica', async () => {
        window.sessionStorage.clear()
        const user = userEvent.setup()
        montar()
        rolar(-3000, 1500)
        await user.click(screen.getByRole('button', { name: /fechar sugestão/i }))
        rolar(-3000, 1500)
        expect(flutuante()).not.toBeInTheDocument()
        expect(screen.getByRole('link')).toBeInTheDocument()
        window.sessionStorage.clear()
    })
})
