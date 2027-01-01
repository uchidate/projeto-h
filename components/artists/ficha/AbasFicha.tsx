import { AbasDaFicha } from '@/components/ui/AbasDaFicha'
import type { Ficha } from './modelo'

/** Barra de abas da ficha do artista: o que a ficha tem e quanto, na mesma ordem das seções. */
export function AbasFicha({ f }: { f: Ficha }) {
    return <AbasDaFicha abas={f.abas} accent={f.accent} rotulo={f.t('tabsLabel')} mostrarQuantos />
}
