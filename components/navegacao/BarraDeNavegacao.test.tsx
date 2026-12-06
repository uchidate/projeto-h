// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { marcarPendente } from '@/lib/navegacao/pendencia'
import { BarraDeNavegacao } from './BarraDeNavegacao'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { cleanup(); vi.useRealTimers() })

describe('BarraDeNavegacao', () => {
    it('acende só depois do atraso e apaga quando a navegação termina', () => {
        render(<BarraDeNavegacao />)
        let fim = () => {}
        act(() => { fim = marcarPendente() })
        expect(screen.queryByRole('progressbar')).toBeNull()
        act(() => { vi.advanceTimersByTime(130) })
        expect(screen.getByRole('progressbar')).toBeTruthy()
        act(() => { fim() })
        expect(screen.queryByRole('progressbar')).toBeNull()
    })

    it('navegação rápida não acende a barra', () => {
        render(<BarraDeNavegacao />)
        let fim = () => {}
        act(() => { fim = marcarPendente() })
        act(() => { vi.advanceTimersByTime(60); fim(); vi.advanceTimersByTime(500) })
        expect(screen.queryByRole('progressbar')).toBeNull()
    })

    it('dois toques seguidos mantêm a barra até o último terminar', () => {
        render(<BarraDeNavegacao />)
        let a = () => {}, b = () => {}
        act(() => { a = marcarPendente(); b = marcarPendente() })
        act(() => { vi.advanceTimersByTime(200) })
        act(() => { a() })
        expect(screen.getByRole('progressbar')).toBeTruthy()
        act(() => { b() })
        expect(screen.queryByRole('progressbar')).toBeNull()
    })
})
