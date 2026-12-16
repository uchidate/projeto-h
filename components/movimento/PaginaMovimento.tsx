import type { Metadata } from 'next'
import { comPt } from '@/lib/i18n/alternates'
import Link from '@/components/i18n/LocalizedLink'
import { notFound } from 'next/navigation'
import { buscarPagina } from '@/lib/movimento/receitas'
import { Creditos } from './Creditos'
import { FilmeNaRolagem } from './FilmeNaRolagem'

export async function metadataDoMovimento(slug: string): Promise<Metadata> {
    const pagina = await buscarPagina('artist', slug)
    if (!pagina) return {}
    return {
        title: `${pagina.nome} em movimento`,
        description: `Role a página e veja o ensaio de ${pagina.nome} ganhar vida, com os momentos da carreira.`,
        // Experiência visual com pouco texto: quem deve aparecer na busca é a ficha.
        robots: { index: false, follow: true },
        alternates: comPt({ canonical: `/pt/artists/${slug}/movimento` }),
    }
}

export async function PaginaMovimento({ slug }: { slug: string }) {
    const pagina = await buscarPagina('artist', slug)
    if (!pagina) notFound()
    return (
        <>
            <h1 className="sr-only">{pagina.nome} em movimento</h1>
            <FilmeNaRolagem pagina={pagina} />
            <div className="page-wrap flex flex-col items-center gap-5 py-16 text-center">
                <Link href={`/artists/${slug}`} data-bloco="movimento-volta-ficha"
                    className="touch-target inline-flex h-12 items-center rounded-full bg-accent px-7 text-[15px] font-extrabold text-[#0d0b0f] hover:opacity-90">
                    Ver a ficha de {pagina.nome}
                </Link>
                <Creditos creditos={pagina.creditos} />
            </div>
        </>
    )
}
