import { metadataDoGrupoEmMovimento, PaginaGrupoMovimento } from '@/components/movimento/PaginaGrupoMovimento'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'
import { paginaLocalizada } from '@/lib/i18n/pagina-localizada'
import { GRUPOS_EM_MOVIMENTO } from '@/lib/movimento/paginas'

export const revalidate = 21600

// Só em português por decisão do manifesto (lib/i18n/route-manifest.ts): em outro idioma, 404.
const pagina = paginaLocalizada<{ slug: string }>({
    soPortugues: true,
    metadata: async ({ params }) => metadataDoGrupoEmMovimento(params.slug),
    render: ({ params }) => <PaginaGrupoMovimento slug={params.slug} />,
})

export function generateStaticParams() {
    return Object.keys(GRUPOS_EM_MOVIMENTO).map(slug => ({ locale: DEFAULT_LOCALE, slug }))
}

export const generateMetadata = pagina.generateMetadata
export default pagina.Page
