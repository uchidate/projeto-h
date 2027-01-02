'use client'
/* eslint-disable react-hooks/set-state-in-effect -- sorteio depende de Math.random(), que não pode rodar durante a renderização (SSR determinístico) */

import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { StoreProduct } from '@/lib/wordpress/store'
import { sortearComDescoberta } from '@/lib/wordpress/store-rotacao'
import { garantirLoja } from '@/lib/wordpress/garantir-loja'
import { StoreCard } from '@/components/loja/StoreCard'
import { useVitrineVista } from '@/components/ui/VitrineVista'

interface Props {
    /** Já vem ordenado (aderência > destaque > desconto > CTR/comissão > posição) — o sorteio só escolhe quais aparecem. */
    produtos: StoreProduct[]
    /** Produtos que o ranking ainda não leu: um deles ocupa o slot de descoberta (ver store-rotacao). Opcional. */
    descobertas?: StoreProduct[]
    contexto: string
    quantidade?: number
}

const CHAVE_VISTOS = 'hh:loja:vistos'

/** Últimos produtos mostrados a este visitante (só no navegador dele; sem rastreio nem envio). */
function lerVistos(): number[] {
    try {
        const v = JSON.parse(localStorage.getItem(CHAVE_VISTOS) ?? '[]')
        return Array.isArray(v) ? v.filter((x): x is number => typeof x === 'number').slice(0, 30) : []
    } catch { return [] }
}

function guardarVistos(ids: number[]) {
    try { localStorage.setItem(CHAVE_VISTOS, JSON.stringify([...new Set(ids)].slice(0, 30))) } catch { /* modo privado/sem storage */ }
}

/**
 * Sorteia quais produtos aparecem a cada NOVA visualização da página, pra não
 * travar sempre os 4 mesmos anúncios pro mesmo visitante que volta várias
 * vezes. Roda no navegador (a página é cacheada por até 5 min via ISR — um
 * sorteio no servidor mostraria o mesmo resultado pra todo mundo até a
 * próxima geração).
 *
 * Ninguém é fixo: o sorteio é PONDERADO pela posição na ordem recebida (que já embute
 * aderência ao conteúdo, CTR e comissão), com bônus leve para destaque/desconto e
 * desconto de peso para o que este visitante viu nas últimas visitas (localStorage).
 * O mais aderente aparece mais, mas não sempre — e não repete a cada visita.
 *
 * Primeiro render usa a ordem recebida do servidor (idêntica ao HTML enviado,
 * sem mismatch de hidratação); o sorteio troca depois, no efeito — roda uma
 * vez por montagem, ou seja, a cada carregamento/navegação da página.
 */
export function PrateleiraRotativa({ produtos, descobertas = [], contexto, quantidade = 10 }: Props) {
    const [exibidos, setExibidos] = useState(() => garantirLoja(produtos.slice(0, quantidade), produtos, 'shopee', 1))

    useEffect(() => {
        const vistos = lerVistos()
        const sorteados = sortearComDescoberta(produtos, descobertas, quantidade, new Set(vistos))
        // Regra de negócio: a prateleira sempre representa a Shopee quando ela
        // tem produto disponível pro contexto — nunca some, mesmo que o sorteio não a tenha escolhido.
        const final = garantirLoja(sorteados, produtos, 'shopee', 1)
        guardarVistos([...final.map(p => p.id), ...vistos])
        setExibidos(final)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sorteia uma vez por montagem (cada visualização da página), não a cada render
    }, [])

    const ref = useVitrineVista<HTMLDivElement>(contexto, exibidos.map(p => p.id), exibidos.filter(p => p.descoberta).map(p => p.id))

    const faixa = useRef<HTMLDivElement>(null)
    const rolar = (sentido: 1 | -1) => faixa.current?.scrollBy({ left: sentido * faixa.current.clientWidth * 0.8, behavior: 'smooth' })
    const seta = 'absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-accent-a11y shadow-lg transition hover:scale-105 hover:bg-accent-a11y hover:text-white sm:flex'

    return (
        // Uma fileira que rola de lado em todos os tamanhos: mais produtos no mesmo espaço, com setas no desktop e o próximo cartão sempre aparecendo pela metade.
        <div ref={ref} className="relative">
            <div ref={faixa} className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-0.5 pb-3 pt-0.5 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden">
                {exibidos.map((p, i) => <div key={p.id} className="w-[56%] shrink-0 snap-start sm:w-[200px] lg:w-[216px] [&>*]:h-full"><StoreCard product={p} posicao={i + 1} contexto={contexto} /></div>)}
            </div>
            {exibidos.length > 4 && (
                <>
                    <button type="button" aria-label="Produtos anteriores" onClick={() => rolar(-1)} className={`${seta} -left-4`}><ChevronLeft className="h-5 w-5" /></button>
                    <button type="button" aria-label="Mais produtos" onClick={() => rolar(1)} className={`${seta} -right-4`}><ChevronRight className="h-5 w-5" /></button>
                </>
            )}
        </div>
    )
}
