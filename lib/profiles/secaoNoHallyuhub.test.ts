import { describe, expect, it } from 'vitest'
import { conteudoTemSecaoGravada, dividirObras, montarSecaoNoHallyuhub, OBRAS_VISIVEIS, secaoTemConteudo, wikipediaDe } from './secaoNoHallyuhub'

const prod = (slug: string, year: number | null, elenco: Array<{ slug: string; role?: string }> = []) => ({ slug, acf: { year }, production_cast: elenco })

describe('conteudoTemSecaoGravada', () => {
    it('reconhece a seção gravada e ignora texto sem ela', () => {
        expect(conteudoTemSecaoGravada('<p>Bio</p><div class="hh-secao"><h2>X no HallyuHub</h2></div>')).toBe(true)
        expect(conteudoTemSecaoGravada('<p>Só prosa</p>')).toBe(false)
        expect(conteudoTemSecaoGravada(null)).toBe(false)
    })
})

describe('montarSecaoNoHallyuhub', () => {
    const base = {
        artistSlug: 'wooyoung',
        productions: [prod('a', 2019, [{ slug: 'wooyoung', role: 'Self' }]), prod('b', 2023, [{ slug: 'outra' }, { slug: 'wooyoung', role: 'Invitation Man' }]), prod('c', 2023, [{ slug: 'wooyoung' }])],
        groups: [{ slug: 'ateez', title: { rendered: 'ATEEZ' } }],
        agency: { slug: 'kq', title: { rendered: 'KQ Entertainment' } },
        acf: { instagram: 'https://www.instagram.com/x', wikipedia_title: 'Jung Wooyoung', videos: [{ title: 'Trailer', url: 'https://youtu.be/abc' }, { title: 'sem url', url: 'javascript:alert(1)' }] },
        tituloDe: (p: { slug: string }) => `Título ${p.slug}`,
    }

    it('ordena da obra mais recente para a mais antiga, desempata pela ordem recebida e pega o papel do próprio artista', () => {
        const s = montarSecaoNoHallyuhub(base)
        expect(s.obras.map((o) => o.slug)).toEqual(['b', 'c', 'a'])
        expect(s.obras[0]).toEqual({ slug: 'b', titulo: 'Título b', ano: 2023, papel: 'Invitation Man' })
        expect(s.obras[1].papel).toBe('')
        expect(s.obras[2].papel).toBe('Self')
    })

    it('marca ex-integrante quando o grupo lista o artista em former_member_slugs ("slug|Nome" ou "slug")', () => {
        const g = (ex: string[]) => ({ slug: 'g', title: { rendered: 'G' }, acf: { former_member_slugs: ex } })
        const ex = (lista: string[]) => montarSecaoNoHallyuhub({ ...base, artistSlug: 'wooyoung', groups: [g(lista)] }).grupos[0].ex
        expect(ex(['wooyoung|Wooyoung'])).toBe(true)
        expect(ex(['Wooyoung'])).toBe(true)
        expect(ex(['outro|Outro'])).toBe(false)
        expect(ex([])).toBe(false)
    })

    it('grupo dissolvido (disbandment_date passada): todo integrante "foi integrante"; data futura ou ausente, não', () => {
        const g = (d?: string) => ({ slug: 'g', title: { rendered: 'G' }, acf: d ? { disbandment_date: d } : {} })
        const ex = (d?: string) => montarSecaoNoHallyuhub({ ...base, groups: [g(d)] }).grupos[0].ex
        expect(ex('20170104')).toBe(true)
        expect(ex('2021-05-22')).toBe(true)
        expect(ex('20990101')).toBe(false)
        expect(ex('')).toBe(false)
        expect(ex(undefined)).toBe(false)
    })

    it('grupo inativo (active = 0) também é "foi integrante"; ativo, não', () => {
        const g = (a?: unknown) => ({ slug: 'g', title: { rendered: 'G' }, acf: a === undefined ? {} : { active: a } })
        const ex = (a?: unknown) => montarSecaoNoHallyuhub({ ...base, groups: [g(a)] }).grupos[0].ex
        expect(ex('0')).toBe(true)
        expect(ex(0)).toBe(true)
        expect(ex('1')).toBe(false)
        expect(ex(false)).toBe(true)
        expect(ex(true)).toBe(false)
        expect(ex(1)).toBe(false)
        expect(ex(undefined)).toBe(false)
    })

    it('traz grupos, agência, Instagram, Wikipédia e só vídeos com URL http(s)', () => {
        const s = montarSecaoNoHallyuhub(base)
        expect(s.grupos).toEqual([{ slug: 'ateez', nome: 'ATEEZ', ex: false }])
        expect(s.agencia).toEqual({ slug: 'kq', nome: 'KQ Entertainment' })
        expect(s.instagram).toBe('https://www.instagram.com/x')
        expect(s.wikipedia).toBe('https://en.wikipedia.org/wiki/Jung_Wooyoung')
        expect(s.videos).toEqual([{ url: 'https://youtu.be/abc', titulo: 'Trailer' }])
    })

    it('sem dados, a seção fica vazia e não se desenha', () => {
        const s = montarSecaoNoHallyuhub({ artistSlug: 'x', productions: [], groups: [], acf: {} })
        expect(secaoTemConteudo(s)).toBe(false)
        expect(s.agencia).toBeNull()
        expect(secaoTemConteudo(montarSecaoNoHallyuhub({ ...base, productions: [], groups: [], agency: null, acf: { instagram: 'https://www.instagram.com/x' } }))).toBe(true)
    })

    it('ano ausente ou inválido vai para o fim e fica sem ano', () => {
        const s = montarSecaoNoHallyuhub({ artistSlug: 'x', productions: [prod('sem', null), prod('com', 2020)], groups: [] })
        expect(s.obras.map((o) => o.slug)).toEqual(['com', 'sem'])
        expect(s.obras[1].ano).toBeNull()
    })
})

describe('dividirObras e wikipediaDe', () => {
    it('mostra 10 à vista e o resto atrás de "ver mais"; sem excesso, não sobra nada', () => {
        const obras = Array.from({ length: 25 }, (_, i) => ({ slug: `o${i}`, titulo: `O${i}`, ano: 2000 + i, papel: '' }))
        const d = dividirObras(obras)
        expect(d.visiveis).toHaveLength(OBRAS_VISIVEIS)
        expect(d.resto).toHaveLength(15)
        expect(dividirObras(obras.slice(0, 7)).resto).toEqual([])
    })

    it('monta o endereço da Wikipédia com underline e preserva vírgula e parêntese', () => {
        expect(wikipediaDe('Lee Bong-joon (actor)')).toBe('https://en.wikipedia.org/wiki/Lee_Bong-joon_(actor)')
        expect(wikipediaDe('')).toBeNull()
        expect(wikipediaDe(undefined)).toBeNull()
    })
})
