/**
 * Abas da ficha de artista (2026-12-05): ficha se consulta, então cada aba diz o que há e quanto. A ordem
 * segue a atividade principal e é a MESMA ordem dos blocos na página, senão o destaque pula na rolagem.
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
}

export type NomesDasAbas = { sobre: string; musicas: string; obras: string; premios: string; carreira: string; vejaTambem: string; noticias: string }

export function abasDoArtista(d: DadosDasAbas, nomes: NomesDasAbas): Aba[] {
    const musica: Aba | false = d.temMusica && { href: '#musica', label: nomes.musicas, quantos: d.musicas || undefined }
    const obras: Aba | false = d.obras > 0 && { href: '#obras', label: nomes.obras, quantos: d.obras }
    const premios: Aba | false = d.premios > 0 && { href: '#premios', label: nomes.premios, quantos: d.premios }
    const carreira: Aba | false = d.temCarreira && { href: '#carreira', label: nomes.carreira }
    const meio = d.ator ? [obras, premios, carreira, musica] : [musica, obras, premios, carreira]
    return [
        { href: '#visao', label: nomes.sobre },
        ...meio,
        d.temUniverso && { href: '#universo', label: d.grupo ?? nomes.vejaTambem },
        d.noticias > 0 && { href: '#ler', label: nomes.noticias, quantos: d.noticias },
    ].filter(Boolean) as Aba[]
}
