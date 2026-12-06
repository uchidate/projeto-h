// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { CHAVE_TRILHA } from '@/lib/navegacao/trilha'
import { useDestinoDoVoltar } from './useDestinoDoVoltar'

let caminho = '/pt/artists/kim-woo-bin'
vi.mock('next/navigation', () => ({ usePathname: () => caminho }))

function Voltar() {
    const { rotulo, aoClicar } = useDestinoDoVoltar('Artistas')
    return <a href="/pt/artists" onClick={aoClicar}>‹ {rotulo}</a>
}

const guardar = (pilha: object[]) => window.sessionStorage.setItem(CHAVE_TRILHA, JSON.stringify(pilha))

describe('useDestinoDoVoltar', () => {
    beforeEach(() => {
        window.sessionStorage.clear()
        caminho = '/pt/artists/kim-woo-bin'
        vi.spyOn(window.history, 'go').mockImplementation(() => {})
    })
    afterEach(() => { cleanup(); vi.restoreAllMocks() })

    it('sem página anterior no site, usa o destino padrão e deixa o link seguir', async () => {
        render(<Voltar />)
        await new Promise(r => setTimeout(r, 120))
        expect(screen.getByRole('link')).toHaveTextContent('‹ Artistas')
        fireEvent.click(screen.getByRole('link'))
        expect(window.history.go).not.toHaveBeenCalled()
    })

    it('com página anterior, mostra o nome dela e volta pelo histórico', async () => {
        guardar([{ caminho: '/pt/blog/cortis-tiktok', rotulo: 'CORTIS no TikTok' }, { caminho, rotulo: 'Kim Woo-bin' }])
        render(<Voltar />)
        await waitFor(() => expect(screen.getByRole('link')).toHaveTextContent('‹ CORTIS no TikTok'))
        expect(fireEvent.click(screen.getByRole('link'))).toBe(false)
        expect(window.history.go).toHaveBeenCalledWith(-1)
    })

    it('anterior sem rótulo gravado cai no nome padrão, mas ainda volta pelo histórico', async () => {
        guardar([{ caminho: '/pt/groups/cortis', rotulo: null }, { caminho, rotulo: null }])
        render(<Voltar />)
        await new Promise(r => setTimeout(r, 120))
        expect(screen.getByRole('link')).toHaveTextContent('‹ Artistas')
        fireEvent.click(screen.getByRole('link'))
        expect(window.history.go).toHaveBeenCalledWith(-1)
    })

    it('clique com Ctrl/Cmd abre em outra aba e não mexe no histórico', async () => {
        guardar([{ caminho: '/pt/groups/cortis', rotulo: 'CORTIS' }, { caminho, rotulo: null }])
        render(<Voltar />)
        await waitFor(() => expect(screen.getByRole('link')).toHaveTextContent('‹ CORTIS'))
        fireEvent.click(screen.getByRole('link'), { ctrlKey: true })
        expect(window.history.go).not.toHaveBeenCalled()
    })

    it('com a vinheta do Google no histórico, volta dois passos para sair da ficha', async () => {
        window.location.hash = '#google_vignette'
        guardar([{ caminho: '/pt/groups/cortis', rotulo: 'CORTIS' }, { caminho, rotulo: null }])
        render(<Voltar />)
        await waitFor(() => expect(screen.getByRole('link')).toHaveTextContent('‹ CORTIS'))
        fireEvent.click(screen.getByRole('link'))
        expect(window.history.go).toHaveBeenCalledWith(-2)
        window.location.hash = ''
    })

    it('trilha que não termina nesta página é ignorada', async () => {
        guardar([{ caminho: '/pt/groups/cortis', rotulo: 'CORTIS' }, { caminho: '/pt/outra', rotulo: 'Outra' }])
        render(<Voltar />)
        await new Promise(r => setTimeout(r, 120))
        expect(screen.getByRole('link')).toHaveTextContent('‹ Artistas')
    })
})
