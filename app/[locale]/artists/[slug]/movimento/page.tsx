import { metadataDoMovimento, PaginaMovimento } from '@/components/movimento/PaginaMovimento'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'
import { paginaLocalizada } from '@/lib/i18n/pagina-localizada'
import { slugsEmMovimento } from '@/lib/movimento/paginas'

// Só em português por decisão do manifesto (lib/i18n/route-manifest.ts): em outro idioma, 404.
const pagina = paginaLocalizada<{ slug: string }>({
    soPortugues: true,
    metadata: async ({ params }) => metadataDoMovimento(params.slug),
    render: ({ params }) => <PaginaMovimento slug={params.slug} />,
})

export function generateStaticParams() {
    return slugsEmMovimento().map(slug => ({ locale: DEFAULT_LOCALE, slug }))
}

export const generateMetadata = pagina.generateMetadata
export default pagina.Page
