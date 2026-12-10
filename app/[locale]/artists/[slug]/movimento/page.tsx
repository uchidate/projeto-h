import { metadataDoMovimento, PaginaMovimento } from '@/components/movimento/PaginaMovimento'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'
import { paginaLocalizada } from '@/lib/i18n/pagina-localizada'
import { listarEspeciais } from '@/lib/movimento/receitas'

// Página nova é publicada sem deploy: aparece em até 10 minutos.
export const revalidate = 600

// Só em português por decisão do manifesto (lib/i18n/route-manifest.ts): em outro idioma, 404.
const pagina = paginaLocalizada<{ slug: string }>({
    soPortugues: true,
    metadata: ({ params }) => metadataDoMovimento(params.slug),
    render: ({ params }) => <PaginaMovimento slug={params.slug} />,
})

export async function generateStaticParams() {
    return (await listarEspeciais()).filter(i => i.tipo === 'artist').map(i => ({ locale: DEFAULT_LOCALE, slug: i.slug }))
}

export const generateMetadata = pagina.generateMetadata
export default pagina.Page
