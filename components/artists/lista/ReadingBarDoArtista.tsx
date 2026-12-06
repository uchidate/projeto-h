'use client'

import { useMemo, useSyncExternalStore, type ComponentProps } from 'react'
import { useTranslations } from 'next-intl'
import { ReadingBar } from '@/components/ui/ReadingBar'
import { interpretarRecentes, lerRecentesCru } from '@/lib/artists/recentes'
import { escolherSugestoes, type Conexao } from '@/lib/artists/sugestoes'
import { useVizinhanca } from './useVizinhanca'

const nenhum = () => () => { /* os recentes só mudam em outra página */ }

/**
 * A barra "onde estou" da ficha de artista, com sugestões que explicam o motivo: quem tem conexão real com o
 * artista (grupo, elenco) e o vizinho da lista de onde a pessoa veio, sem repetir o que ela já abriu.
 */
export function ReadingBarDoArtista({ slug, conexoes, ...barra }: { slug: string; conexoes: Conexao[] } & Omit<ComponentProps<typeof ReadingBar>, 'sugestoes'>) {
    const t = useTranslations('client.readingBar')
    const v = useVizinhanca(slug)
    const recentesCru = useSyncExternalStore(nenhum, lerRecentesCru, () => '')
    const sugestoes = useMemo(() => {
        const vistos = new Set(interpretarRecentes(recentesCru).map(r => r.slug))
        const itens = escolherSugestoes({
            atual: slug, conexoes, vizinhos: v, vistos,
            textoProximo: () => t('proximoNaLista'),
            textoAnterior: () => t('anteriorNaLista'),
            max: 9,
        }).map(s => ({ href: `/artists/${s.slug}`, nome: s.nome, foto: s.foto, papel: s.papel, texto: s.texto, motivo: s.motivo }))
        return {
            origem: v ? { rotulo: v.rotulo, href: v.href } : null,
            proximo: v?.proximo ? { href: `/artists/${v.proximo.slug}`, nome: v.proximo.nome } : null,
            itens,
        }
    }, [slug, conexoes, v, recentesCru, t])
    return <ReadingBar {...barra} sugestoes={sugestoes} />
}
