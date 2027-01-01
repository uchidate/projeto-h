import Link from '@/components/i18n/LocalizedLink'
import { BuscaRecolhivel } from '@/components/ui/BuscaRecolhivel'
import { SearchInput } from '@/components/ui/SearchInput'
import { BlogMarcasFaixa } from '@/components/blog/BlogMarcasFaixa'
import { chipListagem } from '@/lib/ui/listagem'
import { tituloDoBlog } from '@/lib/blog-titulo'
import { formatNumber } from '@/lib/i18n/format'
import type { Locale } from '@/lib/i18n/config'
import type { WPTerm } from '@/lib/wordpress/types'
import type { MarcaDaCategoria } from '@/lib/blog/categoriaLoja'
import type { T } from './comum'

interface Props {
    currentCategory: string | undefined
    currentCategoryLabel: string | undefined
    currentTag: string | undefined
    currentSearch: string | undefined
    total: number
    tipo: 'guias' | undefined
    categoriasChip: WPTerm[]
    emPt: boolean
    categoriaLoja: { rotulo: string; industria?: string; marcas: MarcaDaCategoria[] } | undefined
    locale: Locale
    t: T
}

/**
 * H1 só para leitor de tela e robô: o cabeçalho visual da página é o breadcrumb,
 * e um título grande aqui mexeria no layout.
 */
export function TopoDoBlog({ currentCategory, currentCategoryLabel, currentTag, currentSearch, total, tipo, categoriasChip, emPt, categoriaLoja, locale, t }: Props) {
    return (
        <section className="page-wrap pb-2 pt-3 sm:pt-7" data-bloco="lista-topo">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:flex-nowrap lg:gap-7">
                <h1 className="whitespace-nowrap max-sm:sr-only font-[family-name:var(--font-playfair)] text-[26px] font-bold leading-none sm:text-[44px]">
                    {currentCategoryLabel ?? t('articles')}
                    <span className="sr-only"> {tituloDoBlog({ categoria: currentCategoryLabel, tag: currentTag, busca: currentSearch }, t)}</span>
                    <span className="text-accent">.</span>
                    <span className="ml-3.5 font-sans text-[13px] font-semibold text-muted max-sm:hidden sm:text-[14px]">{formatNumber(total, undefined, locale)}</span>
                </h1>
                <BuscaRecolhivel rotulo={t('searchPlaceholder')} aberta={Boolean(currentSearch)} className="min-w-[150px] flex-1 lg:contents">
                    <SearchInput placeholder={t('searchPlaceholder')} param="search" current={currentSearch} className="!h-11 sm:!h-12 border-border-strong bg-surface lg:!w-full lg:max-w-[520px] lg:flex-1" />
                </BuscaRecolhivel>
                <div className="flex gap-2 overflow-x-auto max-sm:order-2 max-sm:-mr-4 max-sm:min-w-0 max-sm:flex-1 max-sm:pr-4 sm:max-lg:-mx-4 sm:max-lg:basis-[calc(100%+2rem)] sm:max-lg:px-4 max-sm:[&>*]:text-[13px] lg:ml-auto lg:overflow-visible" role="group" aria-label={t('categoriesAria')}>
                    <Link href={tipo === 'guias' ? '/blog?tipo=guias' : '/blog'} className={chipListagem(!currentCategory)}>{t('all')}</Link>
                    {categoriasChip.map(c => (
                        <Link key={c.id} href={`/blog?category=${c.slug}`} className={chipListagem(currentCategory === c.slug)}>{c.name}</Link>
                    ))}
                </div>
            </div>
            {emPt && categoriaLoja && categoriaLoja.marcas.length >= 4 && (
                <BlogMarcasFaixa marcas={categoriaLoja.marcas} rotulo={categoriaLoja.rotulo} todasHref={`/empresas?industry=${categoriaLoja.industria}`} />
            )}
        </section>
    )
}
