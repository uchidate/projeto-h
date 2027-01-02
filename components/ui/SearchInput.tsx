'use client'
/* eslint-disable react-hooks/set-state-in-effect -- controlled input follows external URL state */

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { queryAtual } from '@/lib/listagem/query-atual'
import { consumirFocoBusca, navegarListagem } from '@/lib/listagem/navegar'
import { useTranslations } from 'next-intl'

interface Props {
    placeholder?: string
    param?: string
    current?: string
    className?: string
}

export function SearchInput({ placeholder = 'Buscar...', param = 'search', current = '', className = '' }: Props) {
    const ta = useTranslations('client.acessibilidade')
    const pathname = usePathname()
    const [value, setValue] = useState(current)
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => setValue(current), [current])
    // A busca recarrega a página (ver lib/listagem/navegar.ts): devolve o foco ao campo.
    useEffect(() => {
        if (!consumirFocoBusca()) return
        const campo = inputRef.current
        if (!campo) return
        campo.focus()
        campo.setSelectionRange(campo.value.length, campo.value.length)
    }, [])
    useEffect(() => () => {
        if (timerRef.current) clearTimeout(timerRef.current)
    }, [])

    const push = useCallback((q: string) => {
        const params = queryAtual()
        if (q) { params.set(param, q) } else { params.delete(param) }
        params.delete('page')
        const qs = params.toString()
        navegarListagem(`${pathname}${qs ? `?${qs}` : ''}`, { manterFocoBusca: true })
    }, [pathname, param])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const q = e.target.value
        setValue(q)
        if (timerRef.current) clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => push(q), 400)
    }

    const clear = () => {
        if (timerRef.current) clearTimeout(timerRef.current)
        setValue('')
        push('')
    }

    return (
        <div className={`flex h-9 w-full items-center gap-2 rounded-md border border-border bg-background px-2.5 transition-colors focus-within:border-foreground lg:h-8 lg:w-[280px] lg:shrink-0 ${className}`}>
            <Search className="h-4 w-4 shrink-0 text-muted pointer-events-none" />
            <input
                ref={inputRef}
                type="text"
                value={value}
                onChange={handleChange}
                placeholder={placeholder}
                aria-label={placeholder}
                enterKeyHint="search"
                autoComplete="off"
                className="min-w-0 flex-1 appearance-none input-embutido border-0 bg-transparent p-0 text-[13px] text-foreground outline-hidden placeholder:text-muted focus:outline-hidden focus:ring-0 focus-visible:outline-hidden"
            />
            {value && (
                <button
                    type="button"
                    onClick={clear}
                    className="flex h-6 shrink-0 items-center justify-center rounded-md bg-surface px-1.5 text-muted hover:text-foreground"
                    aria-label={ta('limparBusca')}
                >
                    <X size={12} />
                </button>
            )}
        </div>
    )
}
