// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import mensagens from '@/messages/pt/client.json'
import { ContinueDeOndeParou } from './ContinueDeOndeParou'
import { interpretarRecentes, lerRecentesCru, paraContinuar, registrarLeitura, registrarVisita, type Recente } from '@/lib/artists/recentes'
import { CHAVE_RETOMAR } from '@/lib/artists/retomar'

vi.mock('@/components/i18n/LocalizedLink', () => ({ default: ({ href, children, ...p }: { href: string; children: React.ReactNode }) => <a href={href} {...p}>{children}</a> }))

const item = (slug: string, tipo?: Recente['tipo']): Recente => ({ slug, nome: slug.toUpperCase(), foto: null, papel: null, ...(tipo ? { tipo } : {}) })
const guardados = () => interpretarRecentes(lerRecentesCru())
const desenhar = () => render(<NextIntlClientProvider locale="pt" messages={{ client: { continuar: mensagens.continuar } }}><ContinueDeOndeParou preferido="artista" /></NextIntlClientProvider>)

beforeEach(() => { window.localStorage.clear(); window.sessionStorage.clear() })
afterEach(cleanup)

describe('histórico para continuar', () => {
    it('cada assunto tem as próprias vagas e a releitura não apaga o ponto', () => {
        registrarVisita(item('ator'))
        for (let i = 0; i < 12; i++) registrarVisita(item(`materia-${i}`, 'artigo'))
        expect(guardados().filter(r => r.tipo === 'artigo')).toHaveLength(8)
        expect(guardados().some(r => r.slug === 'ator')).toBe(true)

        registrarLeitura('materia-11', 42)
        registrarLeitura('materia-11', 10)
        registrarVisita(item('materia-11', 'artigo'))
        expect(guardados()[0]).toMatchObject({ slug: 'materia-11', lido: 42 })
    })

    it('leitura pela metade vem primeiro, matéria lida sai e sem leitura vale o assunto da página', () => {
        const lista: Recente[] = [item('g', 'grupo'), { ...item('lida', 'artigo'), lido: 95 }, { ...item('meio', 'artigo'), lido: 40 }, item('a')]
        expect(paraContinuar(lista, 'artista').map(r => r.slug)).toEqual(['meio', 'g', 'a'])
        expect(paraContinuar([item('g', 'grupo'), item('a')], 'artista').map(r => r.slug)).toEqual(['a', 'g'])
    })
})

describe('ContinueDeOndeParou', () => {
    it('não aparece para quem nunca abriu nada', () => {
        expect(desenhar().container.firstChild).toBeNull()
    })

    it('mostra só o mais útil, retoma a leitura e abre o resto para tirar um item', () => {
        registrarVisita(item('a'))
        registrarVisita(item('meio', 'artigo'))
        registrarLeitura('meio', 40)
        desenhar()
        expect(screen.getByText('40% lido')).toBeTruthy()
        expect(screen.queryByText('A')).toBeNull()
        const destaque = screen.getByRole('link', { name: /MEIO/ })
        destaque.addEventListener('click', e => e.preventDefault())
        fireEvent.click(destaque)
        expect(window.sessionStorage.getItem(CHAVE_RETOMAR)).toBe('meio')

        fireEvent.click(screen.getByRole('button', { name: 'Ver mais 1' }))
        fireEvent.click(screen.getByRole('button', { name: 'Remover A' }))
        expect(guardados().map(r => r.slug)).toEqual(['meio'])
    })
})
