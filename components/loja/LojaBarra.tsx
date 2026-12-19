import { Truck } from 'lucide-react'
import { FAIXAS_DE_PRECO, ORDENS_DA_LOJA, montarHref, type ChaveFiltroLoja, type ParamsLoja } from '@/lib/wordpress/store-filtro'

const ROTULO = 'shrink-0 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted'
const TAB = 'shrink-0 whitespace-nowrap border-b-2 px-0.5 pb-1 pt-1 text-[13px] font-semibold transition-colors'
const CHIP = 'flex h-8 shrink-0 items-center whitespace-nowrap rounded-md border px-3 text-[12.5px] font-semibold transition-colors'

/** Ordem e filtros da /loja: ordem como abas sublinhadas; frete grátis e faixas de preço como botões retos. Tudo é link (funciona sem JavaScript). */
export function LojaBarra({ sp, total }: { sp: ParamsLoja; total: number }) {
    const href = (k: ChaveFiltroLoja, v: string) => montarHref(sp, k, v)
    const chip = (ativo: boolean) => `${CHIP} ${ativo ? 'border-foreground bg-foreground text-background' : 'border-border-strong bg-background text-foreground hover:border-foreground'}`
    return (
        <div className="border-y-2 border-accent-a11y py-3">
            <div className="no-scrollbar flex items-center gap-5 overflow-x-auto">
                <span className={ROTULO}>Ordenar</span>
                {ORDENS_DA_LOJA.map(o => {
                    const ativo = (sp.ordem ?? '') === o.chave
                    return <a key={o.rotulo} href={href('ordem', o.chave)} aria-current={ativo ? 'true' : undefined} className={`${TAB} ${ativo ? 'border-accent-a11y text-foreground' : 'border-transparent text-muted hover:text-foreground'}`}>{o.rotulo}</a>
                })}
                <span className="ml-auto hidden shrink-0 font-mono text-[11px] text-muted lg:block" aria-live="polite">{total} produtos</span>
            </div>
            <div className="no-scrollbar mt-2.5 flex items-center gap-2 overflow-x-auto">
                <span className={ROTULO}>Filtrar</span>
                <a href={href('frete', sp.frete === '1' ? '' : '1')} aria-current={sp.frete === '1' ? 'true' : undefined} className={chip(sp.frete === '1')}><Truck className="mr-1.5 h-4 w-4" aria-hidden />Frete grátis</a>
                <span className="mx-1 h-4 w-px shrink-0 bg-border" aria-hidden />
                {FAIXAS_DE_PRECO.map(f => {
                    const ativo = sp.preco === f.chave
                    return <a key={f.chave} href={href('preco', ativo ? '' : f.chave)} aria-current={ativo ? 'true' : undefined} className={chip(ativo)}>{f.rotulo}</a>
                })}
            </div>
        </div>
    )
}
