import { useTranslations } from 'next-intl'
import type { WPAgency } from '@/lib/wordpress/types'
import { GradeDeNumeros } from '@/components/blocks/GradeDeNumeros'

type KeyMetric = NonNullable<NonNullable<WPAgency['acf']>['key_metrics']>[number]

export function AgencyKeyMetrics({ name, keyMetrics }: { name: string; keyMetrics: KeyMetric[] }) {
    const t = useTranslations('entity.agency.ui')
    return (
        <GradeDeNumeros
            id="numeros"
            idTitulo="numeros-agencia"
            eyebrow={t('metrics.inNumbers')}
            titulo={t('metrics.scaleOf', { name })}
            nota={t('metrics.eachNumber')}
            numeros={keyMetrics}
            rotuloData={date => t('metrics.refAsOf', { date })}
            rotuloFonte={t('metrics.source')}
        />
    )
}
