import { fusoValido, horaValida } from '@/lib/events/hora'
import { buildParams, wpBuscarOpcional } from './client'
import { WP_CACHE_TAGS } from './cache'
import { eNoBrasil, TIPOS_DO_EVENTO, type EventoDaAgenda } from '@/lib/events/agenda'

type Registro = { id: number; title?: { rendered?: string }; meta?: Record<string, unknown> }

const texto = (v: unknown) => (typeof v === 'string' ? v : '')

/** "BTS: Novo álbum &#8211; X" vira "Novo álbum – X": sem o grupo e sem entidade HTML. */
const ENTIDADES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#039;': "'" }
export function textoDoTitulo(bruto: string | undefined): string {
    const limpo = (bruto ?? '')
        .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
        .replace(/&(amp|lt|gt|quot);|&#039;/g, m => ENTIDADES[m] ?? m)
        .trim()
    const i = limpo.indexOf(': ')
    return i > 0 ? limpo.slice(i + 2).trim() : limpo
}

const POR_PAGINA = 100
const MAX_PAGINAS = 5

/** A base passou de 100 eventos em 20/12/2026: uma página só deixava datas de fora. */
async function buscarTodos(): Promise<Registro[]> {
    const todos: Registro[] = []
    for (let pagina = 1; pagina <= MAX_PAGINAS; pagina++) {
        const lote = await wpBuscarOpcional<Registro[]>(
            `/wp/v2/events${buildParams({ per_page: POR_PAGINA, page: pagina, status: 'publish', _fields: 'id,title,meta' })}`,
            { revalidate: 3600, tags: [WP_CACHE_TAGS.events] },
        ) ?? []
        if (!Array.isArray(lote)) break
        todos.push(...lote)
        if (lote.length < POR_PAGINA) break
    }
    return todos
}

const VENDAS = ['breve', 'aberta', 'esgotada'] as const
const linkSeguro = (v: unknown) => (typeof v === 'string' && /^https?:\/\//i.test(v) ? v : undefined)

/**
 * Base de eventos (`oc_event`). Só entra o confirmado, com data inteira e grupo. Sem eventos ou com o
 * WordPress fora, a lista vem vazia e a agenda não aparece.
 */
export async function getEventos(): Promise<EventoDaAgenda[]> {
    try {
        const registros = await buscarTodos()
        const comMateria = registros.map(r => Number(r.meta?.ev_post_id) || 0).filter(Boolean)
        const materias = comMateria.length
            ? await wpBuscarOpcional<{ id: number; slug: string }[]>(
                `/wp/v2/posts${buildParams({ include: [...new Set(comMateria)].join(','), per_page: 100, _fields: 'id,slug' })}`,
                { revalidate: 3600, tags: [WP_CACHE_TAGS.events] },
            ) ?? []
            : []
        const slugDe = new Map(materias.map(m => [m.id, m.slug]))
        return registros.flatMap(({ id, title, meta = {} }) => {
            const inicio = texto(meta.ev_inicio)
            const grupoId = Number((meta.ev_grupo_ids as number[] | undefined)?.[0]) || 0
            if (!/^\d{4}-\d{2}-\d{2}$/.test(inicio) || !grupoId || texto(meta.ev_situacao) === 'cancelado' || texto(meta.ev_situacao) === 'adiado') return []
            const tipo = TIPOS_DO_EVENTO.find(t => t === meta.ev_tipo) ?? 'show'
            const cidade = texto(meta.ev_cidade)
            // Show sem cidade não tem o que mostrar; lançamento e estreia vivem do nome.
            // "TWICE: estreia de X" vira só "X": o tipo já aparece no rótulo.
            const nome = textoDoTitulo(title?.rendered).replace(/^estreia de\s+/i, '')
            if (!cidade && (tipo === 'show' || tipo === 'fanmeeting' || !nome)) return []
            return [{
                id, grupoId, inicio, fim: texto(meta.ev_fim) || inicio, cidade, local: texto(meta.ev_local), tipo, titulo: nome,
                brasil: eNoBrasil(cidade, texto(meta.ev_pais)), fonte: texto(meta.ev_fonte_nome),
                materia: slugDe.get(Number(meta.ev_post_id)),
                ingressos: linkSeguro(meta.ev_ingressos_url),
                venda: VENDAS.find(v => v === meta.ev_venda),
                ...(meta.ev_formato === 'serie' || meta.ev_formato === 'filme' ? { formato: meta.ev_formato } : {}),
                ...(texto(meta.ev_elenco) ? { elenco: texto(meta.ev_elenco) } : {}),
                ...(horaValida(meta.ev_hora) && fusoValido(meta.ev_fuso) ? { hora: meta.ev_hora, fuso: meta.ev_fuso } : {}),
            }]
        })
    } catch {
        return []
    }
}
