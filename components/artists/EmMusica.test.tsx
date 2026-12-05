// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { EmMusica } from './EmMusica'
import { abrePelasObras, enderecoDoPlayer, lancamentosDe, temCarreiraEmMusica } from '@/lib/artists/emMusica'
import { abasDoArtista } from '@/lib/artists/abas'
import { __limparMarcasMusicaParaTeste } from '@/lib/musica/marcadas'

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key, useLocale: () => 'pt' }))
vi.mock('@/lib/analytics', () => ({ trackConteudoMarcado: vi.fn() }))

const lancamentos = lancamentosDe([2021, 2024, 2025, 2025, 2026].map((ano, i) => ({
    id: `d${i}`, title: `Faixa ${i}`, type: 'SINGLE' as const, releaseYear: ano, coverUrl: null,
    spotifyUrl: `https://open.spotify.com/album/abc${i}`, tracks: [],
})))
const desenhar = () => render(<EmMusica titulo="X em música" lancamentos={lancamentos} momentos={[{ ano: 2016, titulo: 'Começo' }]} premios={[]} accent="#f36" />)

describe('EmMusica', () => {
    afterEach(cleanup)
    beforeEach(() => {
        window.localStorage.clear()
        __limparMarcasMusicaParaTeste()
    })

    it('"já ouvi" e "favorita" são independentes e ficam no aparelho', () => {
        desenhar()
        fireEvent.click(screen.getByRole('button', { name: 'jaOuvi: Faixa 4' }))
        fireEvent.click(screen.getByRole('button', { name: 'favorita: Faixa 4' }))
        expect(window.localStorage.getItem('hh-musicas-v1')).toBe('{"ouvi":["d4"],"favorita":["d4"]}')
    })

    it('o player do Spotify só entra quando a pessoa pede', () => {
        const { container } = desenhar()
        expect(container.querySelector('iframe')).toBeNull()
        fireEvent.click(screen.getAllByRole('button', { name: 'ouvir' })[0])
        expect(container.querySelector('iframe')?.getAttribute('src')).toBe('https://open.spotify.com/embed/album/abc4')
    })

    it('ano que só tem história entra na linha do tempo, escondido atrás do "ver mais"', () => {
        const { container } = desenhar()
        expect(container.querySelector('#em-musica-2016')?.className).toContain('hidden')
        fireEvent.click(screen.getByRole('button', { name: 'verMais' }))
        expect(container.querySelector('#em-musica-2016')?.className).not.toContain('hidden')
    })

    it('só endereço do Spotify vira player', () => {
        expect(enderecoDoPlayer('https://exemplo.com/album/abc')).toBeNull()
        expect(enderecoDoPlayer('https://open.spotify.com/intl-pt/track/Z9')).toBe('https://open.spotify.com/embed/track/Z9')
    })

    it('quem canta em grupo e tem carreira solo abre pela música, mesmo cadastrado como atriz primeiro', () => {
        expect(abrePelasObras(['actor', 'singer'], true, lancamentos)).toBe(false)
        expect(abrePelasObras(['actor', 'singer'], true, [])).toBe(true)
        expect(abrePelasObras(['actor'], true, lancamentos)).toBe(true)
        expect(abrePelasObras(['singer', 'actor'], true, [])).toBe(false)
    })

    it('só existe com 4 lançamentos em 2 anos', () => {
        expect(temCarreiraEmMusica(lancamentos)).toBe(true)
        expect(temCarreiraEmMusica(lancamentos.slice(0, 3))).toBe(false)
    })

    it('as abas do cantor com a seção seguem a ordem nova', () => {
        const nomes = { sobre: 'S', musicas: 'M', obras: 'O', premios: 'P', carreira: 'C', vejaTambem: 'V', noticias: 'N' }
        const abas = abasDoArtista({ ator: false, emMusica: true, temMusica: true, musicas: 5, obras: 2, premios: 1, temCarreira: true, temUniverso: true, grupo: 'G', noticias: 3 }, nomes)
        expect(abas.map(a => a.href)).toEqual(['#visao', '#musica', '#obras', '#premios', '#carreira', '#ler', '#universo'])
    })
})
