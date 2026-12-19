import { NextRequest, NextResponse } from 'next/server'
import { getStoreProductsDaLoja } from '@/lib/wordpress/store'
import { ordenarPrateleira } from '@/lib/wordpress/store-ranking'
import { clientIpOrUnknown } from '@/lib/http/clientIp'
import { createRateLimiter } from '@/lib/http/rateLimit'

export const dynamic = 'force-dynamic'

const limiter = createRateLimiter({ max: 40, windowMs: 60 * 1000 })
const CATEGORIA = /^[a-z0-9_-]{1,40}$/

const lerIds = (bruto: string | null) => (bruto ?? '').split(',').map(Number).filter(n => Number.isInteger(n) && n > 0).slice(0, 12)

/**
 * Produtos da loja para as faixas pessoais (continue de onde parou, mais da categoria que você abre):
 * `?ids=1,2,3` devolve esses produtos na ordem pedida; `?categoria=kbeauty&excluir=1,2&limite=10` devolve os melhores da categoria.
 * Não grava nada, não usa cookie e responde igual para todo mundo.
 */
export async function GET(req: NextRequest) {
    if (limiter.check(clientIpOrUnknown(req.headers))) return NextResponse.json({ error: 'Muitas consultas, aguarde' }, { status: 429 })
    const ids = lerIds(req.nextUrl.searchParams.get('ids'))
    const categoria = req.nextUrl.searchParams.get('categoria') ?? ''
    if (ids.length === 0 && !CATEGORIA.test(categoria)) return NextResponse.json({ error: 'parâmetros inválidos' }, { status: 400 })
    try {
        const todos = (await getStoreProductsDaLoja()).filter(p => !p.acf.is_hidden && p.acf.affiliate_url)
        let produtos
        if (ids.length > 0) {
            const porId = new Map(todos.map(p => [p.id, p]))
            produtos = ids.map(id => porId.get(id)).filter((p): p is NonNullable<typeof p> => !!p)
        } else {
            const excluir = new Set(lerIds(req.nextUrl.searchParams.get('excluir')))
            const limite = Math.min(Math.max(Number(req.nextUrl.searchParams.get('limite')) || 10, 1), 12)
            produtos = ordenarPrateleira(todos.filter(p => p.acf.category === categoria && !excluir.has(p.id)), `loja:para-voce:${categoria}`).slice(0, limite)
        }
        return NextResponse.json({ produtos }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } })
    } catch {
        return NextResponse.json({ error: 'indisponível' }, { status: 502 })
    }
}
