'use client'

import { LinkExterno } from '@/components/ui/LinkExterno'
import { useState, useSyncExternalStore } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { trackProductClick } from '@/lib/analytics'
import { href } from '@/lib/i18n/routes'
import { itensPorCategoria } from '@/lib/amazon/itens'
import { TEXTO_DA_CATEGORIA } from '@/lib/amazon/textos'
import { linkDoItem, regiaoPeloFuso, type RegiaoAmazon } from '@/lib/amazon/regiao'

const semAssinatura = () => () => {}
const regiaoDoNavegador = (): RegiaoAmazon | null => regiaoPeloFuso(Intl.DateTimeFormat().resolvedOptions().timeZone)
const regiaoNoServidor = (): RegiaoAmazon | null => null

const NOMES: Record<RegiaoAmazon, string> = { us: 'United States', uk: 'United Kingdom' }

/**
 * Página "Shop on Amazon" para quem visita de fora do Brasil, em inglês.
 *
 * A loja vem do fuso do navegador (decidida depois da hidratação, como no bloco das fichas), mas aqui quem
 * visita pode trocar à mão: VPN e viagem erram o fuso, e a página existe só para isso. Sem preço nem foto
 * de produto, porque a Amazon só permite exibi-los pela API de produtos.
 */
export function AmazonLoja() {
    const detectada = useSyncExternalStore(semAssinatura, regiaoDoNavegador, regiaoNoServidor)
    const [escolhida, setEscolhida] = useState<RegiaoAmazon | null>(null)
    const regiao = escolhida ?? detectada
    const categorias = itensPorCategoria()

    return (
        <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
            <header>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Shop K-culture on Amazon</h1>
                <p className="mt-3 max-w-2xl text-base text-muted-foreground">
                    Light sticks, albums, photocard gear, K-beauty, Korean snacks, books and more, picked by the HallyuHub team for people who follow K-pop and Korean dramas outside Brazil.
                    Each link opens the search on Amazon in your country, so you always see the current price and stock.
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                    As an Amazon Associate, HallyuHub earns from qualifying purchases. Buying through our links costs you nothing extra.
                </p>
            </header>

            <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Amazon store">
                <span className="text-sm font-medium">Your Amazon store:</span>
                {(['us', 'uk'] as const).map((r) => (
                    <button
                        key={r}
                        type="button"
                        aria-pressed={regiao === r}
                        onClick={() => setEscolhida(r)}
                        className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-[#FF9900] ${
                            regiao === r ? 'border-[#FF9900] bg-[#FF9900] text-black' : 'border-border bg-background hover:border-[#FF9900]'
                        }`}
                    >
                        {NOMES[r]}
                    </button>
                ))}
            </div>

            {!regiao && (
                <p className="mt-6 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
                    Choose your Amazon store above to see the links.
                    {' '}Shopping from Brazil? Our <a href="/loja" className="font-medium text-foreground underline">Brazilian store</a> has prices in reais.
                </p>
            )}

            <div className="mt-8 space-y-10">
                {categorias.map(({ categoria, itens }) => (
                    <section key={categoria} aria-labelledby={`cat-${categoria}`}>
                        <h2 id={`cat-${categoria}`} className="border-l-4 border-[#FF9900] pl-3 text-xl font-bold">{categoria}</h2>
                        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{TEXTO_DA_CATEGORIA[categoria]}</p>
                        {regiao && (
                            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                                {itens.map((item, i) => (
                                    <li key={item.id}>
                                        <LinkExterno tipo="patrocinado"
                                            href={linkDoItem(regiao, item.busca, regiao === 'uk' ? item.asinUk : item.asin)}
                                           
                                           
                                            onClick={() => trackProductClick({ productId: 900000 + item.id, store: 'amazon', contexto: 'amazon:loja', posicao: i + 1 })}
                                            className="group flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3.5 py-3 transition hover:border-[#FF9900] hover:bg-[#FF9900]/5 focus-visible:outline-2 focus-visible:outline-[#FF9900]"
                                        >
                                            <span className="min-w-0 text-sm font-medium">{item.nome}</span>
                                            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-[#FF9900] text-black transition group-hover:bg-[#FFB84D]">
                                                <ArrowUpRight className="size-4" />
                                            </span>
                                        </LinkExterno>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                ))}
            </div>

            <section aria-labelledby="como-funciona" className="mt-12 max-w-3xl border-t border-border pt-8">
                <h2 id="como-funciona" className="text-xl font-bold">How this page works</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    We list products by name and send you to Amazon search for your country, the United States or the United Kingdom, chosen from your time zone.
                    You can switch stores with the buttons at the top. We do not show prices here because they change all the time; the price and delivery you see on Amazon are the ones that count.
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                    HallyuHub is an Amazon Associate and earns a commission from qualifying purchases made after clicking these links. It costs you nothing extra and helps keep the site running.
                    For Korean culture news, artist profiles and drama guides, see our <a href={href('home', undefined, 'en')} className="font-medium text-foreground underline">English home page</a>.
                </p>
            </section>
        </div>
    )
}
