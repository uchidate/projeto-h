'use client'
import { LinkExterno } from '@/components/ui/LinkExterno'
import { useSyncExternalStore } from 'react'
import { ShoppingBag } from 'lucide-react'
import { SHOPEE_MX_LINKS, SHOPEE_MX_MAIS, ROTULO_CATEGORIA_MX, ehMexico, type CategoriaMx } from '@/lib/loja/shopeeMx'
import { trackProductClick } from '@/lib/analytics'

/**
 * "Compra en México": só nas páginas em espanhol e só para quem está no México. O país vem do navegador depois de
 * carregar (fuso ou idioma), então o HTML da borda é o mesmo para todos. Sem preço; aviso de afiliado visível.
 */
const semAssinatura = () => () => {}
const noNavegador = () => ehMexico(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.languages ?? [navigator.language])
const noServidor = () => false // HTML da borda igual para todos: o país só entra depois da hidratação

export function CompreEnMexico({ locale, contexto }: { locale: string; contexto: string }) {
    const mexico = useSyncExternalStore(semAssinatura, noNavegador, noServidor)
    if (locale !== 'es' || !mexico) return null
    return (
        <aside data-bloco="compra-en-mexico" aria-label="Compra en México" className="page-wrap py-8 border-t border-border/40">
            <p className="flex items-center gap-2 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-accent">
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden /> Compra en México
            </p>
            <h2 className="mt-1 text-[18px] font-black tracking-[-0.03em]">Encuentra productos coreanos en Shopee México</h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {SHOPEE_MX_LINKS.map((l, i) => (
                    <li key={l.sub}>
                        <LinkExterno tipo="patrocinado-nofollow" href={l.url}
                            onClick={() => trackProductClick({ productId: 0, store: 'shopee_mx', contexto: `${contexto}:${l.sub}`, posicao: i + 1 })}
                            className="touch-target flex items-center justify-between border border-border bg-surface px-4 py-3 text-[14px] font-bold transition-colors hover:border-accent/60 hover:bg-accent/5">
                            {l.titulo}
                            <span aria-hidden className="text-accent">→</span>
                        </LinkExterno>
                    </li>
                ))}
            </ul>
            <details className="mt-4 border border-border bg-surface">
                <summary className="touch-target cursor-pointer px-4 py-3 text-[14px] font-black">Ver más búsquedas ({SHOPEE_MX_MAIS.length})</summary>
                <div className="space-y-5 px-4 pb-4">
                    {(Object.keys(ROTULO_CATEGORIA_MX) as CategoriaMx[]).map((cat) => (
                        <section key={cat}>
                            <h3 className="mb-2 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">{ROTULO_CATEGORIA_MX[cat]}</h3>
                            <ul className="flex flex-wrap gap-2">
                                {SHOPEE_MX_MAIS.filter((l) => l.categoria === cat).map((l, i) => (
                                    <li key={l.sub}>
                                        <LinkExterno tipo="patrocinado-nofollow" href={l.url}
                                            onClick={() => trackProductClick({ productId: 0, store: 'shopee_mx', contexto: `${contexto}:${l.sub}`, posicao: i + 1 })}
                                            className="touch-target inline-block border border-border px-3 py-2 text-[13px] font-bold transition-colors hover:border-accent/60 hover:bg-accent/5">
                                            {l.titulo}
                                        </LinkExterno>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            </details>
            <p className="mt-3 text-[12px] text-foreground-subtle">Enlaces de afiliado: HallyuHub puede recibir una comisión por las compras realizadas a través de ellos, sin costo adicional para ti.</p>
        </aside>
    )
}
