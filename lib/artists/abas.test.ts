import { describe, expect, it } from 'vitest'
import { abasDoArtista, type DadosDasAbas } from './abas'

const nomes = { sobre: 'Sobre', musicas: 'Músicas', obras: 'Doramas e filmes', premios: 'Prêmios', carreira: 'Carreira', vejaTambem: 'Veja também', noticias: 'Notícias' }
const tudo: DadosDasAbas = { ator: false, musicas: 4, temMusica: true, obras: 2, premios: 12, temCarreira: true, temUniverso: true, grupo: 'BTS', noticias: 3 }
const rotulos = (d: DadosDasAbas) => abasDoArtista(d, nomes).map(a => a.quantos ? `${a.label} ${a.quantos}` : a.label)

describe('abasDoArtista', () => {
    it('cantor abre pela música e o grupo dá nome à aba', () => {
        expect(rotulos(tudo)).toEqual(['Sobre', 'Músicas 4', 'Doramas e filmes 2', 'Prêmios 12', 'Carreira', 'BTS', 'Notícias 3'])
    })

    it('ator abre pelas obras; sem música não há aba, e sem grupo o nome é "Veja também"', () => {
        expect(rotulos({ ...tudo, ator: true, temMusica: false, musicas: 0, grupo: null })).toEqual(['Sobre', 'Doramas e filmes 2', 'Prêmios 12', 'Carreira', 'Veja também', 'Notícias 3'])
    })

    it('aba sem conteúdo não existe', () => {
        expect(rotulos({ ...tudo, temMusica: false, obras: 0, premios: 0, temCarreira: false, temUniverso: false, noticias: 0 })).toEqual(['Sobre'])
    })
})
