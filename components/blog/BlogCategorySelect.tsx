'use client'

import { usePathname } from 'next/navigation'
import type { WPTerm } from '@/lib/wordpress/types'
import { FilterSelect } from '@/components/ui/FilterSelect'
import { queryAtual } from '@/lib/listagem/query-atual'
import { navegarListagem } from '@/lib/listagem/navegar'
import { useTranslations } from 'next-intl'

interface Props {
    categories: WPTerm[]
    current?: string
}

export function BlogCategorySelect({ categories, current }: Props) {
    const ta = useTranslations('client.acessibilidade')
    const pathname = usePathname()

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const params = queryAtual()
        if (e.target.value) {
            params.set('category', e.target.value)
        } else {
            params.delete('category')
        }
        params.delete('page')
        navegarListagem(`${pathname}${params.toString() ? `?${params}` : ''}`)
    }

    return (
        <FilterSelect
                label="Categoria"
                value={current ?? ''}
                onChange={handleChange}
                aria-label={ta('filtrarCategoria')}
            >
                <option value="">Todas</option>
                {categories.filter(c => c.slug !== 'uncategorized').map(c => (
                    <option key={c.id} value={c.slug}>{c.name} ({c.count})</option>
                ))}
        </FilterSelect>
    )
}
