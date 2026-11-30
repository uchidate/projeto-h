import { slugify } from '@/lib/utils'

/**
 * Assinaturas da redação (decisão do dono, 2026-11-30). São nomes editoriais, um por editoria, e a
 * página Sobre diz isso ao leitor. Não são pessoas: nada de foto, biografia ou perfil social, e no
 * JSON-LD o autor continua sendo o site.
 *
 * Vêm da tag com o nome de quem assina ou, sem ela, da categoria do post; não do autor do WordPress (a rota de usuários é fechada para anônimos e a
 * maioria dos posts nem tem autor lá). O redator do ops escreve na voz de quem assina e usa a mesma
 * ordem de categorias: mudou aqui, mude em `docs/redacao/ASSINATURAS.md`.
 */
const EDITORIAS: ReadonlyArray<readonly [nome: string, categorias: readonly string[]]> = [
    // A ordem decide os posts com mais de uma categoria: da mais específica para a mais geral.
    ['Bia Moreira', ['k-beauty']],
    ['Téo Nakamura', ['comida']],
    ['Lia Andrade', ['noticias-k-pop']],
    ['Nina Prado', ['k-drama', 'k-film', 'reality-shows']],
    ['Davi Lemos', ['webtoons', 'merch']],
    ['Caio Ventura', ['artistas', 'grupos']],
    ['Davi Lemos', ['cultura']],
    ['Caio Ventura', ['k-pop']],
]

/** Quem assina o post sem categoria de nenhuma editoria. */
const GERAL = 'Davi Lemos'

/** Slug da tag de cada assinatura (ex.: `caio-ventura`): marca quem assina fora da própria editoria. */
const POR_TAG = new Map(EDITORIAS.map(([nome]) => [slugify(nome), nome]))

type Termo = { slug: string }

export function assinaturaDoPost(categorias: ReadonlyArray<Termo>, tags: ReadonlyArray<Termo> = []): string {
    const pelaTag = tags.map((t) => POR_TAG.get(t.slug)).find(Boolean)
    if (pelaTag) return pelaTag
    const slugs = new Set(categorias.map((c) => c.slug))
    return EDITORIAS.find(([, alvos]) => alvos.some((a) => slugs.has(a)))?.[0] ?? GERAL
}

/** Coluna é o único formato com opinião: o post leva a tag `coluna` e a página o marca para o leitor. */
export function ehColuna(tags: ReadonlyArray<Termo>): boolean {
    return tags.some((t) => t.slug === 'coluna')
}
