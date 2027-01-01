/**
 * Abas da ficha de artista (2026-12-05): ficha se consulta, então cada aba diz o que há e quanto. A ordem
 * segue a atividade principal e é a MESMA ordem dos blocos na página (ver `ordemDaFicha.ts`), senão o destaque pula na rolagem.
 * Aba sem conteúdo não existe.
 */

export type Aba = { href: string; label: string; quantos?: number }

export type DadosDasAbas = {
    ator: boolean
    musicas: number
    temMusica: boolean
    obras: number
    premios: number
    temCarreira: boolean
    temUniverso: boolean
    grupo: string | null
    noticias: number
    /** Ator com a seção "na tela": notícias sobem e a música vai para o fim. */
    naTela?: boolean
    /** Cantor com a seção "em música": notícias sobem, como na de ator. */
    emMusica?: boolean
    /** Uma linha do tempo só no lugar das seções de música, obras e carreira. */
    linhaUnica?: boolean
}

export type NomesDasAbas = { sobre: string; musicas: string; obras: string; premios: string; carreira: string; vejaTambem: string; noticias: string }

export function abasDoArtista(d: DadosDasAbas, nomes: NomesDasAbas): Aba[] {
    const musica: Aba | false = d.temMusica && { href: '#musica', label: nomes.musicas, quantos: d.musicas || undefined }
    const obras: Aba | false = d.obras > 0 && { href: '#obras', label: nomes.obras, quantos: d.obras }
    const premios: Aba | false = d.premios > 0 && { href: '#premios', label: nomes.premios, quantos: d.premios }
    const carreira: Aba | false = d.temCarreira && { href: '#carreira', label: nomes.carreira }
    const universo: Aba | false = d.temUniverso && { href: '#universo', label: d.grupo ?? nomes.vejaTambem }
    const noticias: Aba | false = d.noticias > 0 && { href: '#ler', label: nomes.noticias, quantos: d.noticias }
    const meio = d.naTela
        ? [obras, premios, carreira, noticias, universo, musica]
        : d.emMusica ? [musica, obras, premios, carreira, noticias, universo]
        : d.ator ? [obras, premios, carreira, musica, universo, noticias] : [musica, obras, premios, carreira, universo, noticias]
    const juntas: (Aba | false)[] = [{ href: '#carreira', label: nomes.carreira }, musica, premios, noticias, universo]
    return [{ href: '#visao', label: nomes.sobre }, ...(d.linhaUnica ? juntas : meio)].filter(Boolean) as Aba[]
}
