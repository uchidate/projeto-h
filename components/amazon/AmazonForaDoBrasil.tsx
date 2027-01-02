'use client'

import { LinkExterno } from '@/components/ui/LinkExterno'
import { useSyncExternalStore } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { href } from '@/lib/i18n/routes'
import { trackProductClick } from '@/lib/analytics'
import { itensParaFicha, type TipoDeFicha } from '@/lib/amazon/itens'
import { linkDoItem, regiaoPeloFuso, type RegiaoAmazon } from '@/lib/amazon/regiao'

const semAssinatura = () => () => {}
const regiaoDoNavegador = (): RegiaoAmazon | null => regiaoPeloFuso(Intl.DateTimeFormat().resolvedOptions().timeZone)
const regiaoNoServidor = (): RegiaoAmazon | null => null

interface Props {
    tipo: TipoDeFicha
    slug: string
    /** Nome do artista, grupo ou obra, para o título do bloco. */
    nome?: string
}

/**
 * "Compre na Amazon" para quem visita as páginas em inglês de fora do Brasil (a loja brasileira é só em português).
 *
 * A região (EUA ou Reino Unido) vem do fuso do navegador, decidida DEPOIS da hidratação: decidir no servidor
 * tiraria a ficha do cache. Brasil e fuso desconhecido não mostram nada. Sem preço, porque a Amazon só
 * permite exibi-lo pela API de produtos; o aviso de afiliado fica sempre visível.
 */
export function AmazonForaDoBrasil({ tipo, slug, nome }: Props) {
    // No servidor e na hidratação o snapshot é null (nada renderiza); no cliente vem o fuso. Sem setState em efeito.
    const regiao = useSyncExternalStore(semAssinatura, regiaoDoNavegador, regiaoNoServidor)

    if (!regiao) return null
    const itens = itensParaFicha(tipo, slug, 4)
    if (itens.length === 0) return null
    const contexto = `amazon:${tipo}:${slug}`

    const titulo = nome
        ? tipo === 'producao' ? `Loved ${nome}? Keep the fandom going` : `Picks for ${nome} fans`
        : 'Fan picks from Amazon'

    return (
        <section aria-labelledby="h-amazon" data-bloco={`${tipo}-amazon`} className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="h-1 bg-[#FF9900]" aria-hidden />
            <div className="p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h2 id="h-amazon" className="text-base font-bold leading-tight sm:text-lg">{titulo}</h2>
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">on Amazon</span>
                </div>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {itens.map((item, i) => (
                        <li key={item.id}>
                            <LinkExterno tipo="patrocinado"
                                href={linkDoItem(regiao, item.busca, regiao === 'uk' ? item.asinUk : item.asin)}
                               
                               
                                onClick={() => trackProductClick({ productId: 900000 + item.id, store: 'amazon', contexto, posicao: i + 1 })}
                                className="group flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3.5 py-2.5 transition hover:border-[#FF9900] hover:bg-[#FF9900]/5 focus-visible:outline-2 focus-visible:outline-[#FF9900]"
                            >
                                <span className="min-w-0">
                                    <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{item.categoria}</span>
                                    <span className="block truncate text-sm font-medium">{item.nome}</span>
                                </span>
                                <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-[#FF9900] text-black transition group-hover:bg-[#FFB84D]">
                                    <ArrowUpRight className="size-4" />
                                </span>
                            </LinkExterno>
                        </li>
                    ))}
                </ul>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <p className="text-[11px] text-muted-foreground">As an Amazon Associate, HallyuHub earns from qualifying purchases.</p>
                    <a href={href('loja', undefined, 'en')} className="text-xs font-semibold underline underline-offset-2 hover:text-[#B36B00]">See all picks</a>
                </div>
            </div>
        </section>
    )
}
