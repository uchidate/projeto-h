import type { Ficha } from './modelo'
import { PremiosSelos } from '@/components/artists/PremiosSelos'

export function SecaoPremios({ f }: { f: Ficha }) {
    const { awards, lojaPremios, t, titulos } = f
    return (
        <>
            <PremiosSelos awards={awards} kicker={t('marcoTipoPremio')} title={titulos.awards} labels={{ won: t('premioVencedor'), nominated: t('premioIndicado') }} preencher={lojaPremios} />
        </>
    )
}
