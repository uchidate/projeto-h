// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { WPGroup } from '@/lib/wordpress/types'
import { GroupTile } from './GroupTile'

vi.mock('@/components/i18n/LocalizedLink', () => ({
    default: ({ href, children, ...r }: { href: string; children: React.ReactNode }) => <a href={href} {...r}>{children}</a>,
}))
vi.mock('next/image', () => ({ default: (p: { alt: string }) => <span data-img={p.alt} /> }))
vi.mock('next-intl', () => ({ useLocale: () => 'pt' }))
vi.mock('@/lib/constants/em-alta', () => ({ estaEmAlta: (n?: number) => (n ?? 0) >= 5 }))

const grupo = (acf: Record<string, unknown>) => ({ id: 1, slug: 'x', title: { rendered: 'X' }, acf } as unknown as WPGroup)
const base = { tipos: {}, textos: { fandom: 'Fandom', ended: 'encerrado' } }

describe('GroupTile — selo em alta', () => {
    it('mostra o selo quando há notícias recentes e o texto foi passado', () => {
        render(<GroupTile group={grupo({ noticias_14d: 9 })} {...base} emAltaVisivel />)
        expect(screen.getByText('em alta')).toBeInTheDocument()
    })
    it('não mostra sem o texto (diretório) nem para grupo encerrado', () => {
        const { rerender } = render(<GroupTile group={grupo({ noticias_14d: 9 })} tipos={{}} textos={{ fandom: 'F', ended: 'encerrado' }} />)
        expect(screen.queryByText('em alta')).toBeNull()
        rerender(<GroupTile group={grupo({ noticias_14d: 9, active: false })} {...base} emAltaVisivel />)
        expect(screen.queryByText('em alta')).toBeNull()
        expect(screen.getByText('encerrado')).toBeInTheDocument()
    })
})

describe('GroupTile — detalhes da trending', () => {
    const textos = { ...base.textos, geracao: () => ({ curta: '5ª gen.', longa: '5ª geração' }), integrantes: (n: number) => `${n} integrantes`, hangul: true }
    const comMembros = grupo({ debut_date: '2024-01-01', name_hangul: '엑스', members: [{}, {}, {}] })
    it('mostra geração, contagem escrita e hangul quando a página pede', () => {
        render(<GroupTile group={comMembros} tipos={{}} textos={textos} />)
        expect(screen.getByText('5ª gen.')).toBeInTheDocument()
        expect(screen.getByText('3 integrantes')).toBeInTheDocument()
        expect(screen.getByText('엑스')).toBeInTheDocument()
    })
    it('o diretório (sem esses textos) continua enxuto', () => {
        render(<GroupTile group={comMembros} tipos={{}} textos={{ fandom: 'F', ended: 'e' }} />)
        expect(screen.queryByText('5ª gen.')).toBeNull()
        expect(screen.queryByText('엑스')).toBeNull()
    })
})
