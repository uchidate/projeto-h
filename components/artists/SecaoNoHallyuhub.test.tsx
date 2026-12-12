import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { montarSecaoNoHallyuhub } from '@/lib/profiles/secaoNoHallyuhub'
import { SecaoNoHallyuhub } from './SecaoNoHallyuhub'

const estado = vi.hoisted(() => ({ locale: 'pt' as 'pt' | 'en' | 'es' | 'ja' }))

// Sobrescreve o mock global (sempre português) para o idioma que cada teste pede.
vi.mock('next-intl', async () => {
    const actual = await vi.importActual<typeof import('next-intl')>('next-intl')
    const mensagens = {
        pt: (await import('@/messages/pt/profile.json')).default, en: (await import('@/messages/en/profile.json')).default,
        es: (await import('@/messages/es/profile.json')).default, ja: (await import('@/messages/ja/profile.json')).default,
    }
    return {
        ...actual,
        useLocale: () => estado.locale,
        useTranslations: (namespace?: string) => actual.createTranslator({ locale: estado.locale, messages: { profile: mensagens[estado.locale] }, namespace: namespace as never }),
    }
})

const producoes = Array.from({ length: 14 }, (_, i) => ({
    slug: `obra-${i}`, acf: { year: 2025 - i }, production_cast: [{ slug: 'wooyoung', role: i === 0 ? 'Invitation Man' : '' }],
}))

const secao = montarSecaoNoHallyuhub({
    artistSlug: 'wooyoung',
    productions: producoes,
    groups: [{ slug: 'ateez', title: { rendered: 'ATEEZ' } }],
    agency: { slug: 'kq-entertainment', title: { rendered: 'KQ Entertainment' } },
    acf: { instagram: 'https://www.instagram.com/x', wikipedia_title: 'Jung Wooyoung', videos: [{ title: 'Trailer', url: 'https://youtu.be/abc' }] },
    tituloDe: (p) => `Obra ${p.slug.split('-')[1]}`,
})

function html(locale: 'pt' | 'en' | 'es' | 'ja') {
    estado.locale = locale
    return renderToStaticMarkup(<SecaoNoHallyuhub secao={secao} nome="Wooyoung" />)
}

describe('SecaoNoHallyuhub', () => {
    it('português: título, 10 obras à vista, "ver mais" com as outras 4 no HTML, papel e ano', () => {
        const saida = html('pt')
        expect(saida).toContain('Wooyoung no HallyuHub')
        expect(saida).toContain('Está no elenco de')
        expect(saida).toContain('(2025, como Invitation Man)')
        expect(saida).toContain('(2024)')
        const [antes, dentro] = saida.split('<details>')
        expect((antes.match(/href="[^"]*\/productions\//g) ?? []).length).toBe(10)
        expect((dentro.match(/href="[^"]*\/productions\//g) ?? []).length).toBe(4)
        expect(dentro).toContain('Ver mais 4 obras')
    })

    it('ex-integrante: "Também foi integrante de", e grupo atual segue "Também é integrante de"', () => {
        estado.locale = 'pt'
        const s2 = montarSecaoNoHallyuhub({
            artistSlug: 'wooyoung', productions: producoes,
            groups: [{ slug: 'ateez', title: { rendered: 'ATEEZ' } }, { slug: 'antigo', title: { rendered: 'ANTIGO' }, acf: { former_member_slugs: ['wooyoung|Wooyoung'] } }],
            tituloDe: (p) => p.slug,
        })
        const saida = renderToStaticMarkup(<SecaoNoHallyuhub secao={s2} nome="Wooyoung" />)
        expect(saida).toMatch(/Também foi integrante de[^<]*<a[^>]*\/groups\/antigo/)
        expect(saida).not.toMatch(/Também é integrante de[^<]*<a[^>]*\/groups\/antigo/)
        expect(saida).toContain('/groups/ateez')
    })

    it('liga grupo, agência, vídeo, Instagram e Wikipédia, sem frase de gênero', () => {
        const saida = html('pt')
        expect(saida).toContain('/groups/ateez')
        expect(saida).toContain('/agencies/kq-entertainment')
        expect(saida).toContain('https://youtu.be/abc')
        expect(saida).toContain('https://www.instagram.com/x')
        expect(saida).toContain('https://en.wikipedia.org/wiki/Jung_Wooyoung')
        expect(saida).not.toMatch(/\b(Ela|Ele|She|He)\b/)
    })

    it('inglês, espanhol e japonês usam os próprios rótulos e a pontuação do idioma', () => {
        expect(html('en')).toContain('Wooyoung on HallyuHub')
        expect(html('en')).toContain('Appears in the cast of')
        expect(html('en')).toContain('(2025, as Invitation Man)')
        expect(html('en')).toContain('Show 4 more works')
        expect(html('es')).toContain('Wooyoung en HallyuHub')
        expect(html('es')).toContain('Aparece en el elenco de')
        expect(html('es')).toContain('Ver 4 obras más')
        const ja = html('ja')
        expect(ja).toContain('HallyuHubのWooyoung')
        expect(ja).toContain('出演作品:')
        expect(ja).toContain('。')
    })

    it('até 10 obras: não desenha "ver mais"', () => {
        const curta = montarSecaoNoHallyuhub({ artistSlug: 'x', productions: producoes.slice(0, 3), groups: [] })
        estado.locale = 'pt'
        const saida = renderToStaticMarkup(<SecaoNoHallyuhub secao={curta} nome="X" />)
        expect(saida).not.toContain('<details>')
        expect(saida).not.toContain('Ver mais')
    })
})
