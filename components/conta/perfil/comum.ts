import type { useTranslations } from 'next-intl'

/** Tradutores da conta (client.conta.perfil e client.conta). */
export type TPerfil = ReturnType<typeof useTranslations<'client.conta.perfil'>>
export type TConta = ReturnType<typeof useTranslations<'client.conta'>>


