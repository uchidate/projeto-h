import type { Metadata } from 'next'
import Link from '@/components/i18n/LocalizedLink'
import { notFound } from 'next/navigation'
import { paginaEmMovimento } from '@/lib/movimento/paginas'
import { FilmeNaRolagem } from './FilmeNaRolagem'

export function metadataDoMovimento(slug: string): Metadata {
    const pagina = paginaEmMovimento(slug)
    if (!pagina) return {}
    return {
        title: `${pagina.nome} em movimento`,
        description: `Role a página e veja o ensaio de ${pagina.nome} ganhar vida, com os momentos da carreira.`,
        // Experiência visual com pouco texto: quem deve aparecer na busca é a ficha.
        robots: { index: false, follow: true },
        alternates: { canonical: `/artists/${slug}/movimento` },
    }
}

export function PaginaMovimento({ slug }: { slug: string }) {
    const pagina = paginaEmMovimento(slug)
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
                <p className="max-w-[520px] text-[12px] leading-relaxed text-muted">
                    <a href={pagina.credito.fonte} target="_blank" rel="noopener noreferrer" className="underline">{pagina.credito.texto}</a>
                    {', licença '}
                    <a href={pagina.credito.licencaUrl} target="_blank" rel="noopener noreferrer" className="underline">{pagina.credito.licenca}</a>.
                </p>
            </div>
        </>
    )
}
