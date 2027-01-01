import type { getTranslations } from 'next-intl/server'
import type { WPCompany } from '@/lib/wordpress/types'

/** Tradutor da ficha de empresa (namespace entity.company.ui). */
export type Ui = Awaited<ReturnType<typeof getTranslations<'entity.company.ui'>>>

/** Campos ACF da empresa, como a página os lê. */
export type AcfEmpresa = NonNullable<WPCompany['acf']>

export function semAcento(s: string): string {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

/**
 * Palavras-núcleo do nome do produto (sem parênteses, sem palavras curtas) — o
 * título do anúncio na loja quase nunca é igual ao nome editorial ("Buldak (Hot
 * Chicken Ramen)" vs "Caixa Lamen Coreano Super Apimentado Buldak 140g 40
 * Pacotes"), então a correspondência exige que TODAS as palavras-núcleo
 * apareçam no título, não substring completa.
 */
export function nucleoProduto(nome: string): string[] {
    return semAcento(nome.replace(/\(.*?\)/g, '')).split(/\s+/).filter(w => w.length >= 3)
}
