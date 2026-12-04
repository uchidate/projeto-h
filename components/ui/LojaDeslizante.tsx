'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ExternalLink, X } from 'lucide-react'
import type { StoreProduct } from '@/lib/wordpress/store'
import { calcularDesconto } from '@/lib/wordpress/store'
import { stripHtml } from '@/lib/utils'
import { trackLojaDeslizanteFechada, trackProductClick } from '@/lib/analytics'
import { Preco } from '@/components/ui/Preco'

const LOJAS: Record<string, string> = { shopee: 'Shopee', amazon: 'Amazon', mercadolivre: 'Mercado Livre', magalu: 'Magalu', shein: 'Shein' }
const CHAVE = 'hh_loja_deslizante_fechada'
const lerFechada = () => { try { return sessionStorage.getItem(CHAVE) === '1' } catch { return false } }

type Retangulo = Pick<DOMRect, 'top' | 'bottom' | 'left' | 'right'>

/** Dois retângulos se cruzam? Encostar nas bordas não conta. */
export function sobrepoe(a: Retangulo, b: Retangulo): boolean {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
}

/**
 * Cartão que entra no canto inferior esquerdo depois de o leitor passar de ~45% da página.
 * Só no desktop (no celular o rodapé já tem o anúncio fixo e o banner de consentimento),
 * é compacto para pouco invadir o texto, fecha no X e não volta na mesma sessão.
 */
export function LojaDeslizante({ product, bloco, contexto }: { product?: StoreProduct; bloco: string; contexto: string }) {
    const [visivel, setVisivel] = useState(false)
    const [sobreAnuncio, setSobreAnuncio] = useState(false)
    const cartao = useRef<HTMLElement>(null)

    useEffect(() => {
        if (!product?.acf.affiliate_url || lerFechada()) return
        if (!window.matchMedia?.('(min-width: 1280px)').matches) return
        const aoRolar = () => {
            const alvo = document.documentElement.scrollHeight - window.innerHeight
            if (alvo > 0 && window.scrollY / alvo > 0.45) { setVisivel(true); window.removeEventListener('scroll', aoRolar) }
        }
        window.addEventListener('scroll', aoRolar, { passive: true })
        return () => window.removeEventListener('scroll', aoRolar)
    }, [product])

    // Política do AdSense: nada pode ficar por cima de um anúncio. Enquanto o cartão cruza um
    // anúncio com conteúdo, ele se esconde (continua montado) e volta quando a página rola.
    useEffect(() => {
        if (!visivel) return
        let quadro = 0
        const verificar = () => {
            quadro = 0
            const caixa = cartao.current?.getBoundingClientRect()
            if (!caixa) return
            const cruza = [...document.querySelectorAll<HTMLElement>('ins.adsbygoogle')].some(ad => {
                const r = ad.getBoundingClientRect()
                return r.height > 1 && ad.getAttribute('data-ad-status') !== 'unfilled' && sobrepoe(caixa, r)
            })
            setSobreAnuncio(cruza)
        }
        const agendar = () => { if (!quadro) quadro = requestAnimationFrame(verificar) }
        verificar()
        window.addEventListener('scroll', agendar, { passive: true })
        window.addEventListener('resize', agendar)
        // O anúncio também pode preencher com o leitor parado, sem rolagem para avisar.
        const observador = new MutationObserver(agendar)
        observador.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-ad-status', 'style'] })
        return () => { observador.disconnect(); window.removeEventListener('scroll', agendar); window.removeEventListener('resize', agendar); if (quadro) cancelAnimationFrame(quadro) }
    }, [visivel])

    const url = product?.acf.affiliate_url
    if (!visivel || !product || !url) return null
    const { acf } = product
    const nome = stripHtml(product.title.rendered)
    const fechar = () => { try { sessionStorage.setItem(CHAVE, '1') } catch { /* sem storage */ } trackLojaDeslizanteFechada(bloco); setVisivel(false) }
    const desconto = calcularDesconto(acf.price, acf.original_price)
    const loja = LOJAS[acf.store ?? ''] ?? 'Loja parceira'
    return (
        <aside ref={cartao} data-bloco={bloco} aria-label="Achado da loja" aria-hidden={sobreAnuncio || undefined} inert={sobreAnuncio || undefined}
            className={`${sobreAnuncio ? 'pointer-events-none invisible' : ''} fixed bottom-6 left-6 z-40 w-[300px] animate-in slide-in-from-bottom-4 fade-in rounded-xl border border-border bg-surface shadow-[0_12px_40px_rgb(0_0_0/0.22)] duration-300`}>
            <button type="button" onClick={fechar} aria-label="Fechar" className="absolute right-1.5 top-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors after:absolute after:-inset-2 after:content-[''] hover:bg-background hover:text-foreground">
                <X size={14} aria-hidden />
            </button>
            <a href={url} target="_blank" rel="noopener noreferrer sponsored" className="group block p-3"
                onClick={() => trackProductClick({ productId: product.id, store: acf.store ?? 'outro', contexto })}>
                <span className="block pr-7 font-mono text-[10px] font-black uppercase tracking-[0.14em]">
                    <span className="text-accent">Achado da loja</span>
                    <span className="text-foreground-subtle"> · {loja}</span>
                </span>
                <span className="mt-2 flex gap-3">
                    <span className="relative block h-[88px] w-[88px] shrink-0 overflow-hidden rounded-lg bg-background">
                        {acf.image_url && <Image src={acf.image_url} alt={nome} fill sizes="88px" className="object-cover transition-transform duration-300 group-hover:scale-105" />}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col justify-between">
                        <span className="line-clamp-2 text-[13px] font-semibold leading-snug text-foreground">{nome}</span>
                        <span className="flex flex-wrap items-baseline gap-x-1.5">
                            {acf.price && <span className="text-[20px] font-black leading-none"><Preco valor={acf.price} /></span>}
                            {desconto !== null && <span className="text-[11px] font-black text-accent">-{desconto}%</span>}
                            {acf.original_price && desconto !== null && <span className="text-[11px] text-muted line-through">{acf.original_price}</span>}
                        </span>
                        <span className="flex items-center gap-1.5 text-[12px] font-black text-accent group-hover:underline">
                            Ver oferta <ExternalLink size={12} aria-hidden />
                        </span>
                    </span>
                </span>
                <span className="mt-2 block text-[10px] text-foreground-subtle">Link de afiliado: o HallyuHub pode receber comissão.</span>
            </a>
        </aside>
    )
}
