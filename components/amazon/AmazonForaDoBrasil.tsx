'use client'

import { useSyncExternalStore } from 'react'
import { ExternalLink } from 'lucide-react'
import { trackProductClick } from '@/lib/analytics'
import { itensParaFicha, type TipoDeFicha } from '@/lib/amazon/itens'
import { linkDaAmazon, regiaoPeloFuso, type RegiaoAmazon } from '@/lib/amazon/regiao'

const semAssinatura = () => () => {}
const regiaoDoNavegador = (): RegiaoAmazon | null => regiaoPeloFuso(Intl.DateTimeFormat().resolvedOptions().timeZone)
const regiaoNoServidor = (): RegiaoAmazon | null => null

interface Props {
    tipo: TipoDeFicha
    slug: string
}

/**
 * "Compre na Amazon" para quem visita as páginas em inglês de fora do Brasil (a loja brasileira é só em português).
 *
 * A região (EUA ou Reino Unido) vem do fuso do navegador, decidida DEPOIS da hidratação: decidir no servidor
 * tiraria a ficha do cache. Brasil e fuso desconhecido não mostram nada. Sem preço, porque a Amazon só
 * permite exibi-lo pela API de produtos; o aviso de afiliado fica sempre visível.
 */
export function AmazonForaDoBrasil({ tipo, slug }: Props) {
    // No servidor e na hidratação o snapshot é null (nada renderiza); no cliente vem o fuso. Sem setState em efeito.
    const regiao = useSyncExternalStore(semAssinatura, regiaoDoNavegador, regiaoNoServidor)

    if (!regiao) return null
    const itens = itensParaFicha(tipo, slug)
    if (itens.length === 0) return null
    const contexto = `amazon:${tipo}:${slug}`

    return (
        <section aria-labelledby="h-amazon" data-bloco={`${tipo}-amazon`} className="rounded-2xl border border-border bg-card p-5">
            <h2 id="h-amazon" className="text-lg font-semibold">Shop on Amazon</h2>
            <p className="mt-1 text-sm text-muted-foreground">Picks for fans, from the Amazon store in your region.</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {itens.map((item, i) => (
                    <li key={item.id}>
                        <a
                            href={linkDaAmazon(regiao, item.busca)}
                            target="_blank"
                            rel="sponsored noopener noreferrer"
                            onClick={() => trackProductClick({ productId: 900000 + item.id, store: 'amazon', contexto, posicao: i + 1 })}
                            className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3 text-sm hover:bg-muted"
                        >
                            <span>{item.nome}</span>
                            <ExternalLink aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                        </a>
                    </li>
                ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">As an Amazon Associate, HallyuHub earns from qualifying purchases.</p>
        </section>
    )
}
