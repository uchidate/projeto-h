// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { WPPost } from '@/lib/wordpress/types'

vi.mock('@/components/i18n/LocalizedLink', () => ({
    default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a>,
}))
// eslint-disable-next-line @next/next/no-img-element
vi.mock('next/image', () => ({ default: (p: { alt: string }) => <img alt={p.alt} /> }))

import { ArtigosEmCartoes } from './ArtigosEmCartoes'

const post = (id: number, slug: string, title: string, categories: number[] = []) =>
    ({ id, slug, categories, title: { rendered: title } }) as unknown as WPPost
const base = { termoDeBusca: 'Crash Landing', titulo: 'Artigos', rotuloVerMais: 'ver mais' }

describe('ArtigosEmCartoes — contrato do bloco', () => {
    it('sem artigos não renderiza nada', () => {
        const { container } = render(<ArtigosEmCartoes {...base} posts={[]} />)
        expect(container).toBeEmptyDOMElement()
    })

    it('mostra no máximo 3 cartões, linkados pelo slug, e o link leva à busca do termo', () => {
        const posts = [1, 2, 3, 4].map(n => post(n, `a${n}`, `Artigo ${n}`))
        const { container } = render(<ArtigosEmCartoes {...base} posts={posts} />)
        expect(container.querySelectorAll('a[href^="/blog/a"]').length).toBe(3)
        expect(container.querySelector('a[href="/blog?search=Crash%20Landing"]')).not.toBeNull()
        expect(screen.getByText('ver mais')).toBeInTheDocument()
    })

    it('a categoria vem do mapa quando existe; âncora e medição são configuráveis', () => {
        const { container } = render(
            <ArtigosEmCartoes {...base} id="noticias" bloco="outro" posts={[post(1, 'a', 'Artigo', [7])]} categoryMap={{ 7: { name: 'Doramas', slug: 'doramas' } }} />,
        )
        expect(screen.getByText('Doramas')).toBeInTheDocument()
        expect(container.querySelector('section#noticias[data-bloco="outro"]')).not.toBeNull()
    })
})
