import type { WPGroup } from '@/lib/wordpress/types'
import { getYear } from '@/lib/utils'

/** Regra do cartão de grupo (fandom e linha de meta). Um endereço só: o desenho mora em components/groups/lista/GroupTile. */
/** Nome do fandom só quando é um nome: vazio, "N/A" e textos longos não viram gancho. */
export function fandomValido(valor: unknown): string | undefined {
    const nome = String(valor ?? '').trim()
    return nome && nome.length <= 28 && !/^(n\/?a|-|—|desconhecido|unknown|nenhum)$/i.test(nome) ? nome : undefined
}

/** Linha de meta dos cards de diretório e do "em alta": tipo traduzido · ano de estreia. */
export function metaTipoAno(acf: NonNullable<WPGroup['acf']>, tipos: Record<string, string>): string {
    return [acf.type ? (tipos[acf.type] ?? acf.type) : '', getYear(acf.debut_date)].filter(Boolean).join(' · ')
}
