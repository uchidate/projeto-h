import { intlLocale } from '@/lib/i18n/format'
import { STORE_LABELS, CATEGORY_LABELS, formatCategory } from '@/lib/wordpress/store'
import type { ChaveFiltroLoja, ParamsLoja } from '@/lib/wordpress/store-filtro'
import { CONTAGEM, TITULO_DE_FILTRO, filtro } from './comum'

interface Props {
    sp: ParamsLoja
    totalOfertas: number
    totalQuedas: number
    categoryCount: Record<string, number>
    storeCount: Record<string, number>
    setParam: (key: ChaveFiltroLoja, value: string) => string
}

/** A coluna de filtros: categorias, ofertas, quedas e loja. */
export function FiltrosDaLoja({ sp, totalOfertas, totalQuedas, categoryCount, storeCount, setParam }: Props) {
    return (
        <aside aria-label="Filtros" className="hidden lg:block lg:rounded-md lg:border lg:border-border lg:bg-background lg:px-4 lg:py-3 lg:sticky lg:top-[60px] lg:block lg:max-h-[calc(100dvh-72px)] lg:space-y-2 lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-width:thin]">
            <div className="sticky top-0 z-20 -mx-4 border-y border-border bg-background px-4 py-2.5 lg:static lg:mx-0 lg:border-0 lg:px-0 lg:pb-0 lg:pt-2.5">
                <p className={`${TITULO_DE_FILTRO} hidden lg:block`}>Categorias</p>
                <div className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col lg:gap-0" role="group" aria-label="Categorias">
                    <a href={setParam('categoria', '')} className={filtro(!sp.categoria)}>Todos</a>
                    {totalOfertas > 0 && (
                        <a href={setParam('ofertas', sp.ofertas === '1' ? '' : '1')} className={filtro(sp.ofertas === '1')}>
                            <span>Ofertas</span><span className={CONTAGEM}>{totalOfertas}</span>
                        </a>
                    )}
                    {totalQuedas > 0 && (
                        <a href={setParam('queda', sp.queda === '1' ? '' : '1')} className={filtro(sp.queda === '1')}>
                            <span>Baixou de preço</span><span className={CONTAGEM}>{totalQuedas}</span>
                        </a>
                    )}
                    {Object.entries(categoryCount)
                        .sort((a, b) => (CATEGORY_LABELS[a[0]] ?? a[0]).localeCompare(CATEGORY_LABELS[b[0]] ?? b[0], intlLocale()))
                        .map(([cat, count]) => (
                            <a key={cat} href={setParam('categoria', cat)} className={filtro(sp.categoria === cat)}>
                                <span>{formatCategory(cat)}</span><span className={CONTAGEM}>{count}</span>
                            </a>
                        ))}
                </div>
            </div>

            <div className="mt-3 lg:mt-0">
                <p className={TITULO_DE_FILTRO}>Loja</p>
                <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:gap-0 lg:px-0" role="group" aria-label="Loja">
                    <a href={setParam('loja', '')} className={filtro(!sp.loja)}>Todas</a>
                    {Object.entries(storeCount)
                        .sort((a, b) => (STORE_LABELS[a[0]] ?? a[0]).localeCompare(STORE_LABELS[b[0]] ?? b[0], intlLocale()))
                        .map(([loja, count]) => (
                            <a key={loja} href={setParam('loja', loja)} className={filtro(sp.loja === loja)}>
                                <span>{STORE_LABELS[loja] ?? loja}</span><span className={CONTAGEM}>{count}</span>
                            </a>
                        ))}
                </div>
            </div>
        </aside>
    )
}
