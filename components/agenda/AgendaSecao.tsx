import { AgendaDoFa } from './AgendaDoFa'
import { hojeNoBrasil, porVir } from '@/lib/events/agenda'
import { getEventos } from '@/lib/wordpress/events'
import { getGroupsByIds } from '@/lib/wordpress/groups'
import { getWPImage, stripHtml } from '@/lib/utils'

/** Busca a agenda e entrega ao navegador só o que ele desenha. Sem evento por vir, nada aparece. */
export async function AgendaSecao({ completa = false }: { completa?: boolean }) {
    const hoje = hojeNoBrasil()
    const eventos = porVir(await getEventos(), hoje)
    if (eventos.length === 0) return null
    const grupos = (await getGroupsByIds([...new Set(eventos.map(e => e.grupoId))])).map(g => ({
        id: g.id, slug: g.slug, nome: stripHtml(g.title?.rendered ?? ''),
        foto: getWPImage(g._embedded, g.featured_image_url)?.src ?? '',
    }))
    if (grupos.length === 0) return null
    return <AgendaDoFa eventos={eventos.filter(e => grupos.some(g => g.id === e.grupoId))} grupos={grupos} hojeDoServidor={hoje} completa={completa} />
}
