import { WP_API_NAMESPACE } from '@/lib/constants/identidade.mjs'
import { wpBuscarOpcional, buildParams } from './client'
import { stripHtml } from '@/lib/utils'

export type MencaoAcervo =
    | { type: 'artist'; href: string; title: string; image?: string | null }
    | { type: 'group'; href: string; title: string; image?: string | null }
    | { type: 'production'; href: string; title: string; image?: string | null }
    | { type: 'food'; href: string; title: string; image?: string | null }
    | { type: 'company'; href: string; title: string; image?: string | null }

type RawItem = { id: number; slug: string; title: { rendered: string }; content: { rendered: string }; featured_image_url?: string | null }

const CPT = ['artist', 'group', 'production', 'food', 'company'] as const
export type Cpt = typeof CPT[number]
const HREF_BASE: Record<Cpt, string> = {
    artist: '/artists', group: '/groups', production: '/productions', food: '/comidas', company: '/empresas',
}

function semAcento(s: string): string {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

/**
 * A busca nativa do WP não filtra por relevância real (ex: "Samsung" devolveu
 * perfis sem nenhuma relação) — por isso o resultado é revalidado aqui contra
 * título+conteúdo de verdade, igual `filtrarPostsQueCitam` faz pro blog.
 */
async function buscarECitar(cpt: Cpt, nome: string, limite: number, excluirSlug?: string): Promise<RawItem[]> {
    const items = await wpBuscarOpcional<RawItem[]>(
        `/wp/v2/${cpt}${buildParams({ search: nome, per_page: limite * 4, status: 'publish', _fields: 'id,slug,title,content,featured_image_url' })}`,
        { revalidate: 1800 },
    ).catch(() => [])
    const alvo = semAcento(nome).trim()
    return items
        .filter(it => it.slug !== excluirSlug)
        .filter(it => semAcento(`${it.title.rendered} ${stripHtml(it.content.rendered)}`).includes(alvo))
        .slice(0, limite)
}

/**
 * Artista, grupo, produção, comida e empresa do acervo cujo texto realmente cita
 * o nome — fecha o laço entre a ficha atual e qualquer outra que já mencione a
 * mesma marca/prato, incluindo empresa↔comida (Nongshim↔Shin Ramyun), que levam
 * à mesma vitrine da loja dos dois lados. `excluirCpt`/`excluirSlug` evitam que a
 * própria ficha chamadora apareça como "menção" de si mesma.
 */
type RespostaIndice = { indexado?: boolean; itens?: { type: Cpt; slug: string; title: string; featured_image_url?: string | null }[] }

/**
 * Lê as menções do índice do WordPress (`/hallyuhub/v1/mencoes`, calculado numa varredura só por
 * `hh.mjs indice-mencoes`). Evita 1 a 5 buscas `LIKE '%nome%'` por página, que varrem a tabela
 * inteira (1 a 9 s cada) e saturavam o MySQL. `null` = índice ausente ou nome fora dele: quem
 * chama volta à busca por texto, nunca trata a lacuna como "ninguém cita".
 */
async function mencoesDoIndice(nome: string, tipos: readonly Cpt[], limite: number, opts?: { excluirCpt?: Cpt; excluirSlug?: string }): Promise<MencaoAcervo[] | null> {
    const resposta = await wpBuscarOpcional<RespostaIndice>(
        `/${WP_API_NAMESPACE}/mencoes${buildParams({ nome, tipos: tipos.join(','), limite, excluir_cpt: opts?.excluirCpt, excluir_slug: opts?.excluirSlug })}`,
        { revalidate: 21600 },
    ).catch(() => null)
    if (!resposta || resposta.indexado !== true || !Array.isArray(resposta.itens)) return null
    return resposta.itens.map(item => ({
        type: item.type,
        href: `${HREF_BASE[item.type]}/${item.slug}`,
        title: item.title,
        image: item.featured_image_url,
    }))
}

export async function getMencoesNoAcervo(
    nome: string,
    limitPorTipo = 3,
    opts?: { excluirCpt?: Cpt; excluirSlug?: string; tipos?: Cpt[] },
): Promise<MencaoAcervo[]> {
    if (nome.trim().length < 3) return []
    const tipos = opts?.tipos ?? CPT
    const doIndice = await mencoesDoIndice(nome, tipos, limitPorTipo, opts)
    if (doIndice) return doIndice
    try {
        const resultados = await Promise.all(
            tipos.map(cpt => buscarECitar(cpt, nome, limitPorTipo, opts?.excluirCpt === cpt ? opts.excluirSlug : undefined)),
        )
        return tipos.flatMap((cpt, i) =>
            resultados[i].map(item => ({
                type: cpt,
                href: `${HREF_BASE[cpt]}/${item.slug}`,
                title: item.title.rendered,
                image: item.featured_image_url,
            })),
        )
    } catch {
        return []
    }
}
