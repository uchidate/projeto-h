/**
 * Ordem das seções da ficha de artista, por tipo de perfil. Fica aqui, fora do JSX, ao lado de `abas.ts`:
 * as abas prometem a mesma ordem dos blocos, e ter as duas regras perto (e esta com teste) evita que
 * uma mude sem a outra. A ficha só desenha o que cada id manda; seção sem conteúdo não desenha nada.
 */

export type SecaoDaFicha =
    | 'linhaUnica' | 'obras' | 'anuncioObras' | 'premios' | 'carreira' | 'musica'
    | 'lojaMeio' | 'ler' | 'mapa' | 'universo'

export type TipoDePerfil = {
    /** Grupo, solo e tela numa linha do tempo só. */
    linhaUnica: boolean
    /** Atuação é a principal e há "na tela": obras logo após a visão geral. */
    abreNaTela: boolean
    /** Cantor com carreira solo: música primeiro. */
    abreEmMusica: boolean
    /** Papel principal é de ator (decide a ordem quando nenhuma seção especial abre a página). */
    ator: boolean
}

export function ordemDaFicha({ linhaUnica, abreNaTela, abreEmMusica, ator }: TipoDePerfil): SecaoDaFicha[] {
    if (linhaUnica) return ['linhaUnica', 'premios', 'lojaMeio', 'ler', 'mapa', 'universo']
    if (abreNaTela) return ['obras', 'anuncioObras', 'premios', 'carreira', 'lojaMeio', 'ler', 'mapa', 'universo', 'musica']
    if (abreEmMusica) return ['musica', 'obras', 'premios', 'carreira', 'lojaMeio', 'ler', 'mapa', 'universo']
    const miolo: SecaoDaFicha[] = ator ? ['obras', 'premios', 'carreira', 'musica'] : ['musica', 'obras', 'premios', 'carreira']
    return [...miolo, 'lojaMeio', 'universo', 'ler']
}
