import { AbasDaFicha } from '@/components/ui/AbasDaFicha'
import type { Ficha } from './modelo'

/** Seção da ficha do grupo: Abas. Só aparece com mais de uma. */
export function SecaoAbas({ f }: { f: Ficha }) {
    return <AbasDaFicha abas={f.abas} accent={f.accent} rotulo={f.t('tabsLabel')} tomAtivo="destaque" compacta minimo={2} />
}
