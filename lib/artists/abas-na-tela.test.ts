import { describe, it, expect } from 'vitest'
import { abasDoArtista } from './abas'

const nomes = { sobre: 'Sobre', musicas: 'Músicas', obras: 'Obras', premios: 'Prêmios', carreira: 'Carreira', vejaTambem: 'Veja também', noticias: 'Notícias' }
const dados = { ator: true, temMusica: true, musicas: 2, obras: 11, premios: 1, temCarreira: true, temUniverso: true, grupo: null, noticias: 3 }

describe('abas da ficha de ator com "na tela"', () => {
    it('sobe as notícias e deixa a música por último, na ordem dos blocos', () => {
        expect(abasDoArtista({ ...dados, naTela: true }, nomes).map(a => a.href))
            .toEqual(['#visao', '#obras', '#premios', '#carreira', '#ler', '#universo', '#musica'])
    })

    it('sem "na tela" a ordem anterior se mantém', () => {
        expect(abasDoArtista(dados, nomes).map(a => a.href))
            .toEqual(['#visao', '#obras', '#premios', '#carreira', '#musica', '#universo', '#ler'])
    })
})
