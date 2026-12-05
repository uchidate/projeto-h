// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import messages from '@/messages/pt/client.json'
import { LinhaUnica } from './LinhaUnica'
import { citaOGrupo, destaqueDoAno, itensDaLinha, temLinhaUnica } from '@/lib/artists/linhaUnica'
import type { Lancamento } from '@/lib/artists/emMusica'
import type { ObraNaTela } from '@/lib/artists/naTela'

const musica = (id: string, ano: number, title = id): Lancamento => ({ id, title, type: 'SINGLE', releaseYear: ano, coverUrl: null, spotifyUrl: `https://open.spotify.com/album/${id}` })
const obra = (slug: string, ano: number, titulo = slug): ObraNaTela => ({ slug, titulo, ano, nota: 0, tipo: 'drama', episodios: 0, emissora: '', capa: '', cena: '', trailer: '', plataformas: [] })

const SOLO = [musica('a', 2023), musica('b', 2024), musica('c', 2025), musica('d', 2025)]
const OBRAS = [obra('o1', 2021), obra('o2', 2023), obra('o3', 2025), obra('o4', 2026, 'BLACKPINK: O Filme')]
const GRUPO = [musica('g1', 2016)]

afterEach(cleanup)

describe('linha do tempo única', () => {
    it('só aparece quando há duas histórias para juntar', () => {
        expect(temLinhaUnica(SOLO, OBRAS, [])).toBe(true)
        expect(temLinhaUnica(SOLO, [], GRUPO)).toBe(true)
        expect(temLinhaUnica(SOLO, [], [])).toBe(false)
        expect(temLinhaUnica([], [], GRUPO)).toBe(false)
    })

    it('reconhece o grupo só como palavra inteira', () => {
        expect(citaOGrupo('IVE: o show', 'IVE')).toBe(true)
        expect(citaOGrupo('Alive', 'IVE')).toBe(false)
        expect(citaOGrupo('(G)I-DLE no palco', '(G)I-DLE')).toBe(true)
    })

    it('separa as faixas e não repete o mesmo título no mesmo ano', () => {
        const itens = itensDaLinha([...SOLO, musica('x', 2016, 'G1')], OBRAS, GRUPO, 'BLACKPINK')
        expect(itens.filter(i => i.faixa === 'grupo')).toHaveLength(2)
        expect(itens.filter(i => i.faixa === 'solo')).toHaveLength(4)
        expect(itens.filter(i => i.faixa === 'tela')).toHaveLength(3)
    })

    it('escolhe o destaque por regra: álbum, depois a obra de melhor nota', () => {
        const ep = { ...musica('ep', 2025), type: 'EP' as const }
        const boa = { ...obra('boa', 2025), nota: 9 }
        const doAno = itensDaLinha([musica('s', 2025), ep], [obra('fraca', 2025), boa], [], '')
        expect(destaqueDoAno(doAno)?.musica?.id).toBe('ep')
        expect(destaqueDoAno(doAno.filter(i => i.musica?.id !== 'ep'))?.obra?.slug).toBe('boa')
    })

    it('filtra por faixa e conta o que foi marcado', () => {
        render(
            <NextIntlClientProvider locale="pt" messages={{ client: (messages as { client?: object }).client ?? messages }}>
                <LinhaUnica titulo="A história" nome="Jisoo" anoDeNascimento={1995} itens={itensDaLinha(SOLO, OBRAS, GRUPO, 'BLACKPINK')} grupo="BLACKPINK" estreiaDoGrupo={2016} momentos={[]} premios={[]} accent="#e0257f" />
            </NextIntlClientProvider>,
        )
        expect(screen.getByText('0/5')).toBeTruthy()
        fireEvent.click(screen.getByRole('button', { name: 'Já ouvi: a' }))
        expect(screen.getByText('1/5')).toBeTruthy()
        expect(screen.getByText('1 de 9')).toBeTruthy()
        expect(screen.getByText('o1')).toBeTruthy()
        fireEvent.click(screen.getByRole('button', { name: 'Atuação' }))
        expect(screen.queryByText('o1')).toBeNull()
        expect(screen.getByText('Começo no BLACKPINK')).toBeTruthy()
    })
})
