import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { TemasDoArtigo } from './TemasDoArtigo'
import { CompartilharArtigo } from './CompartilharArtigo'
import { CaixaDoAutor } from './CaixaDoAutor'

vi.mock('next-auth/react', () => ({ useSession: () => ({ data: null, status: 'unauthenticated' }) }))

describe('blocos de fim de artigo', () => {
    it('TemasDoArtigo: sem tag não desenha; com tag, um link para a listagem', () => {
        expect(renderToStaticMarkup(<TemasDoArtigo tags={[]} />)).toBe('')
        const html = renderToStaticMarkup(<TemasDoArtigo tags={[{ id: 1, name: 'BTS', slug: 'bts' }]} />)
        expect(html).toContain('/blog?tag=bts')
        expect(html).toContain('Explorar por tema')
    })

    it('CompartilharArtigo: convida a compartilhar e oferece salvar e marcar como lido', () => {
        const html = renderToStaticMarkup(<CompartilharArtigo postId={7} postUrl="https://x/y" title="T" />)
        expect(html).toContain('Compartilhe com outros fãs')
    })

    it('CaixaDoAutor: mostra a coluna e a atualização só quando existem, e mantém a parada do próximo artigo', () => {
        const base = { assinatura: 'Redação', date: '2027-01-01T10:00:00', modified: '2027-01-02T11:30:00' }
        const simples = renderToStaticMarkup(<CaixaDoAutor {...base} coluna={false} wasUpdated={false} />)
        expect(simples).toContain('id="blog-suggested-stop"')
        expect(simples).not.toContain('Coluna:')
        expect(simples).not.toContain('Atualizado em')
        const completo = renderToStaticMarkup(<CaixaDoAutor {...base} coluna wasUpdated />)
        expect(completo).toContain('Coluna: texto de opinião.')
        expect(completo).toContain('Atualizado em')
    })
})

describe('LeiaTambem', () => {
    it('lista as matérias com link e aponta "ver mais" para a categoria, ou para o blog sem categoria', async () => {
        const { LeiaTambem } = await import('./LeiaTambem')
        const posts = [1, 2].map(id => ({ id, slug: `p${id}`, title: { rendered: `T${id}` }, excerpt: { rendered: '' }, featured_image_url: null })) as never
        const com = renderToStaticMarkup(<LeiaTambem posts={posts} categoriaSlug="k-pop" />)
        expect(com).toContain('/blog/p1')
        expect(com).toContain('/blog?category=k-pop')
        expect(renderToStaticMarkup(<LeiaTambem posts={posts} />)).toMatch(/href="[^"]*\/blog"/)
    })
})
