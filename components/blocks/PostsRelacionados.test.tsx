// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { WPPost } from '@/lib/wordpress/types'

vi.mock('@/components/i18n/LocalizedLink', () => ({
    default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a>,
}))
// eslint-disable-next-line @next/next/no-img-element
vi.mock('next/image', () => ({ default: (p: { alt: string }) => <img alt={p.alt} /> }))

import { PostsRelacionados } from './PostsRelacionados'

function post(slug: string, title: string): WPPost {
    return { id: 1, slug, date: '2026-12-01T10:00:00', title: { rendered: title }, excerpt: { rendered: '' } } as unknown as WPPost
}

describe('PostsRelacionados — contrato do bloco', () => {
    it('sem artigos não renderiza nada', () => {
        const { container } = render(<PostsRelacionados posts={[]} name="IVE" accent="#000" />)
        expect(container).toBeEmptyDOMElement()
    })

    it('linka cada artigo pelo slug e o cabeçalho leva ao blog filtrado pelo nome', () => {
        const { container } = render(<PostsRelacionados posts={[post('primeiro', 'Primeiro'), post('segundo', 'Segundo')]} name="IVE" accent="#000" />)
        expect(container.querySelector('a[href="/blog/primeiro"]')).not.toBeNull()
        expect(container.querySelector('a[href="/blog/segundo"]')).not.toBeNull()
        expect(container.querySelector('a[href="/blog?search=IVE"]')).not.toBeNull()
        expect(screen.getByText('Primeiro')).toBeInTheDocument()
    })
})
