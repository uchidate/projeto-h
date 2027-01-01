export interface CartaoTorcida {
    slug: string
    nome: string
    cor: string
    /** Nomes dos grupos da torcida (o primeiro é o principal). */
    grupos: string[]
    grupoSlug: string | null
    /** ID do post do grupo principal no WordPress — é o que liga a torcida ao "seguir grupo" da conta. */
    grupoId: number | null
    foto: string | null
    ano: number | null
    encerrado: boolean
    /** Dias até a próxima estreia comemorada (aniversário do grupo), se houver uma perto. */
    diasProximaData: number | null
}

export const SOMBRA = 'shadow-[5px_5px_0_#15102b] dark:shadow-[5px_5px_0_#000]'
export const SOMBRA_G = 'shadow-[7px_7px_0_#15102b] dark:shadow-[7px_7px_0_#000]'

export type TFandoms = ReturnType<typeof import('next-intl').useTranslations<'client.fandoms'>>
