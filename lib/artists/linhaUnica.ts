/**
 * Linha do tempo única da ficha (2026-12-05): quem tem carreira em grupo, solo e na tela via três seções
 * separadas contando a mesma história. Aqui tudo vira item de um eixo de anos só, em até três faixas.
 */
import { temCarreiraEmMusica, type Lancamento } from './emMusica'
import { temCarreiraNaTela, type ObraNaTela } from './naTela'

export type Faixa = 'grupo' | 'solo' | 'tela'
export const FAIXAS: Faixa[] = ['solo', 'tela', 'grupo']

export type ItemDaLinha =
    | { faixa: 'grupo' | 'solo'; musica: Lancamento; obra?: undefined; ano: number }
    | { faixa: 'grupo' | 'tela'; obra: ObraNaTela; musica?: undefined; ano: number }

/**
 * Vale a linha única quando há mais de uma história para juntar: música solo E tela, ou o grupo com
 * lançamentos ao lado de uma das duas. Fora disso a ficha segue com a seção própria.
 */
export function temLinhaUnica(solo: Lancamento[], obras: ObraNaTela[], doGrupo: Lancamento[]): boolean {
    const musica = temCarreiraEmMusica(solo)
    const tela = temCarreiraNaTela(obras)
    return (musica && tela) || (doGrupo.length > 0 && (musica || tela))
}

/** O nome do grupo como palavra inteira: "IVE" não pode casar com "Alive". */
export function citaOGrupo(titulo: string, grupo: string): boolean {
    if (!grupo) return false
    const nome = grupo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`(^|[^\\p{L}\\p{N}])${nome}($|[^\\p{L}\\p{N}])`, 'iu').test(titulo)
}

export function itensDaLinha(solo: Lancamento[], obras: ObraNaTela[], doGrupo: Lancamento[], grupo: string): ItemDaLinha[] {
    const vistos = new Set<string>()
    const musicas = (lista: Lancamento[], faixa: 'grupo' | 'solo'): ItemDaLinha[] => lista.flatMap(musica => {
        const ano = musica.releaseYear ?? 0
        const chave = `${ano}::${musica.title.trim().toLowerCase()}`
        // O mesmo título na lista do grupo e na do artista é um lançamento só.
        if (!ano || vistos.has(chave)) return []
        vistos.add(chave)
        return [{ faixa, musica, ano }]
    })
    return [
        ...musicas(doGrupo, 'grupo'),
        ...musicas(solo, 'solo'),
        ...obras.filter(o => o.ano).map(obra => ({ faixa: citaOGrupo(obra.titulo, grupo) ? 'grupo' as const : 'tela' as const, obra, ano: obra.ano })),
    ]
}

/**
 * O destaque do ano segue uma regra só: álbum ou EP, se houver; senão a obra de melhor nota; senão o
 * primeiro lançamento. Nada de escolha à mão.
 */
export function destaqueDoAno(doAno: ItemDaLinha[]): ItemDaLinha | undefined {
    const album = doAno.find(i => i.faixa === 'solo' && (i.musica?.type === 'ALBUM' || i.musica?.type === 'EP'))
    if (album) return album
    const obra = doAno.filter(i => i.obra && i.faixa === 'tela').sort((a, b) => b.obra!.nota - a.obra!.nota)[0]
    return obra ?? doAno.find(i => i.faixa === 'solo') ?? doAno[0]
}

export const chaveDoItem = (i: ItemDaLinha) => (i.musica ? `m-${i.musica.id}` : `o-${i.obra.slug}`)
