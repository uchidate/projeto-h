// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import en from '@/messages/en/client.json'
import ja from '@/messages/ja/client.json'
import type { EventoDaAgenda } from '@/lib/events/agenda'

const estado = vi.hoisted(() => ({ locale: 'en' as 'en' | 'ja' }))
vi.mock('next-intl', async () => {
    const { createTranslator } = await vi.importActual<typeof import('next-intl')>('next-intl')
    const { default: en } = await import('@/messages/en/client.json')
    const { default: ja } = await import('@/messages/ja/client.json')
    return {
        useLocale: () => estado.locale,
        useTranslations: (namespace: string) => createTranslator({ locale: estado.locale, messages: { client: estado.locale === 'ja' ? ja : en } as never, namespace: namespace as never }),
    }
})
vi.mock('@/components/i18n/LocalizedLink', () => ({ default: ({ href, children, ...p }: { href: string; children: React.ReactNode }) => <a href={href} {...p}>{children}</a> }))

import { AgendaDoFa } from './AgendaDoFa'

const evento = (id: number, inicio: string, cidade: string, extra: Partial<EventoDaAgenda> = {}): EventoDaAgenda =>
    ({ id, grupoId: 10, inicio, fim: inicio, cidade, local: 'Arena', brasil: false, fonte: 'F', ...extra })
const EVENTOS = [evento(1, '2099-01-05', 'Tóquio, Japão'), evento(2, '2099-03-18', 'São Paulo', { brasil: true })]
const GRUPOS = [{ id: 10, slug: 'a', nome: 'Grupo A', foto: '' }]

describe('agenda do fã em outros idiomas', () => {
    it('inglês: textos, data e cidade traduzidos', () => {
        estado.locale = 'en'
        render(<AgendaDoFa eventos={EVENTOS} grupos={GRUPOS} hojeDoServidor="2099-01-01" completa />)
        expect(screen.getByText('🇧🇷 IN BRAZIL')).toBeTruthy()
        expect(screen.getByText('Fan agenda')).toBeTruthy()
        expect(screen.getByText('On the road · 2 stops')).toBeTruthy()
        expect(screen.getByText('March 18, 2099')).toBeTruthy()
        expect(screen.getAllByText('Tokyo').length).toBeGreaterThan(0)
        expect(screen.getByText('January 2099')).toBeTruthy()
        expect(screen.queryByText(/Vem aí|Agenda do fã/)).toBeNull()
    })
    it('japonês: textos e data traduzidos', () => {
        estado.locale = 'ja'
        render(<AgendaDoFa eventos={EVENTOS} grupos={GRUPOS} hojeDoServidor="2099-01-01" />)
        expect(screen.getByText('ファンのスケジュール')).toBeTruthy()
        expect(screen.getByText('2099年3月18日')).toBeTruthy()
        expect(screen.getAllByText('東京').length).toBeGreaterThan(0)
    })
})

describe('mensagens da agenda', () => {
    it('os quatro idiomas têm as mesmas chaves', async () => {
        const { default: pt } = await import('@/messages/pt/client.json')
        const { default: es } = await import('@/messages/es/client.json')
        const chaves = (o: unknown, p = ''): string[] =>
            Object.entries(o as Record<string, unknown>).flatMap(([k, v]) => (typeof v === 'object' && v ? chaves(v, `${p}${k}.`) : [`${p}${k}`])).sort()
        const base = chaves(pt.agenda)
        for (const outro of [en.agenda, es.agenda, ja.agenda]) expect(chaves(outro)).toEqual(base)
    })
})
