import type { NomesDasAbas } from '@/lib/artists/abas'

type Chave = 'tabs.sobre' | 'tabs.musicas' | 'tabs.doramas' | 'tabs.premios' | 'tabs.carreira' | 'tabs.vejaTambem' | 'tabs.noticias'

/** Nomes das abas a partir das mensagens `profile.artistC`; ficha e barra usam os mesmos. */
export function nomesDasAbas(t: (chave: Chave) => string): NomesDasAbas {
    return {
        sobre: t('tabs.sobre'), musicas: t('tabs.musicas'), obras: t('tabs.doramas'), premios: t('tabs.premios'),
        carreira: t('tabs.carreira'), vejaTambem: t('tabs.vejaTambem'), noticias: t('tabs.noticias'),
    }
}
