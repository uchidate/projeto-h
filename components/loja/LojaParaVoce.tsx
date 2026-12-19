'use client'

import { useEffect, useState } from 'react'
import { categoriaPreferida, lerInteresses } from '@/lib/loja/interesses'
import { formatCategory, type StoreProduct } from '@/lib/wordpress/store'
import { LojaFaixa } from '@/components/loja/LojaFaixa'

const SEM_LINKS = new Map()

async function buscar(query: string): Promise<StoreProduct[]> {
    try {
        const r = await fetch(`/api/loja/produtos?${query}`)
        if (!r.ok) return []
        const j = await r.json() as { produtos?: StoreProduct[] }
        return Array.isArray(j.produtos) ? j.produtos : []
    } catch { return [] }
}

/**
 * Faixas pessoais da /loja, só para quem já abriu produtos: "Continue de onde parou" e "Mais de {categoria}".
 * O que o visitante abriu fica no navegador dele; o site só recebe o pedido dos produtos, sem identificar ninguém.
 */
export function LojaParaVoce() {
    const [recentes, setRecentes] = useState<StoreProduct[]>([])
    const [categoria, setCategoria] = useState<{ chave: string; produtos: StoreProduct[] } | null>(null)

    useEffect(() => {
        const interesses = lerInteresses()
        let vivo = true
        if (interesses.recentes.length >= 1) {
            buscar(`ids=${interesses.recentes.join(',')}`).then(p => { if (vivo) setRecentes(p.slice(0, 10)) })
        }
        const preferida = categoriaPreferida(interesses)
        if (preferida) {
            buscar(`categoria=${encodeURIComponent(preferida)}&excluir=${interesses.recentes.join(',')}&limite=10`).then(p => { if (vivo && p.length >= 4) setCategoria({ chave: preferida, produtos: p }) })
        }
        return () => { vivo = false }
    }, [])

    return (
        <>
            {recentes.length >= 1 && (
                <LojaFaixa titulo="Continue de onde parou" subtitulo="Os produtos que você abriu por último" produtos={recentes} contexto="loja:continue" productLinks={SEM_LINKS} tema="roxo" />
            )}
            {categoria && (
                <LojaFaixa titulo={`Mais de ${formatCategory(categoria.chave)}`} subtitulo="Você tem aberto bastante desta categoria" produtos={categoria.produtos} contexto="loja:para-voce" productLinks={SEM_LINKS} tema="roxo" />
            )}
        </>
    )
}
