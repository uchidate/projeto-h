import { notFound } from 'next/navigation'
import { AmazonLoja } from '@/components/amazon/AmazonLoja'
import { LojaListagem, metadataLoja } from '@/components/loja/LojaListagem'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'
import { metadataDaRota } from '@/lib/i18n/metadata-pagina'
import { paginaLocalizada } from '@/lib/i18n/pagina-localizada'

// Português: catálogo das lojas brasileiras. Inglês: só a lista de produtos da Amazon (EUA e Reino Unido) para
// quem visita de fora do Brasil, indexável, com texto próprio por categoria. Espanhol e japonês: 404.
// Estática de propósito: ler `searchParams` aqui tornaria a rota dinâmica (`cache-control: no-store`).
// Com filtro ou busca, um rewrite de lib/i18n/rotas-migradas.mjs manda a mesma URL (só em português) para ./filtrado.
export const revalidate = 300

const SEM_FILTRO = Promise.resolve({})

const pagina = paginaLocalizada({
    metadata: ({ locale }) => {
        if (locale === DEFAULT_LOCALE) return metadataLoja
        if (locale !== 'en') return {}
        return metadataDaRota({
            locale,
            rota: 'loja',
            titulo: 'K-pop, K-beauty and Korean Culture Picks on Amazon',
            descricao: 'Light sticks, albums, photocard gear, K-beauty, Korean snacks and books picked by HallyuHub, with tips on what to check before you buy. Links to Amazon US and UK.',
        })
    },
    render: ({ locale }) => {
        if (locale === DEFAULT_LOCALE) return <LojaListagem searchParams={SEM_FILTRO} />
        if (locale === 'en') return <AmazonLoja />
        notFound()
    },
})

export const generateMetadata = pagina.generateMetadata
export default pagina.Page
