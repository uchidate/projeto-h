'use client'
import { LinkExterno } from '@/components/ui/LinkExterno'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ExternalLink, X } from 'lucide-react'
import type { StoreProduct } from '@/lib/wordpress/store'
import { calcularDesconto } from '@/lib/wordpress/store'
import { tituloDe } from '@/lib/utils'
import { trackLojaDeslizanteFechada, trackProductClick } from '@/lib/analytics'
import { chamadaDaLoja } from '@/lib/wordpress/chamada-da-loja'
import { Preco } from '@/components/ui/Preco'
import { SeloDesconto } from '@/components/loja/store-card/SeloDesconto'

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
    const nome = tituloDe(product)
    const fechar = () => { try { sessionStorage.setItem(CHAVE, '1') } catch { /* sem storage */ } trackLojaDeslizanteFechada(bloco); setVisivel(false) }
    const desconto = calcularDesconto(acf.price, acf.original_price)
    const loja = LOJAS[acf.store ?? ''] ?? 'Loja parceira'
    return (
        <aside ref={cartao} data-bloco={bloco} aria-label="Da nossa Loja" aria-hidden={sobreAnuncio || undefined} inert={sobreAnuncio || undefined}
            className={`${sobreAnuncio ? 'pointer-events-none invisible' : ''} fixed bottom-6 left-6 z-40 w-[320px] animate-in slide-in-from-bottom-4 fade-in overflow-hidden rounded-xl border-2 border-accent bg-surface shadow-[0_14px_40px_rgb(233_21_98/0.35)] duration-300`}>
            <button type="button" onClick={fechar} aria-label="Fechar" className="absolute right-1.5 top-1 z-10 flex h-7 w-7 items-center justify-center rounded-full text-white transition-colors after:absolute after:-inset-2 after:content-[''] hover:bg-white/20">
                <X size={14} aria-hidden />
            </button>
            <LinkExterno tipo="patrocinado" href={url} className="group block"
                onClick={() => trackProductClick({ productId: product.id, store: acf.store ?? 'outro', contexto })}>
                <span className="block bg-linear-to-r from-[#e91562] to-[#ff246e] py-2.5 pl-3 pr-10 font-mono text-[11px] font-black uppercase tracking-[0.14em] text-white">
                    Da nossa Loja · {loja}
                </span>
                <span className="flex gap-3 px-3 pt-3">
                    <span className="relative block h-[96px] w-[96px] shrink-0 overflow-hidden rounded-lg bg-background">
                        {acf.image_url && <Image src={acf.image_url} alt={nome} fill sizes="96px" className="object-cover transition-transform duration-300 group-hover:scale-105" />}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col justify-between">
                        <span className="line-clamp-2 text-[13px] font-semibold leading-snug text-foreground">{nome}</span>
                        <span className="flex flex-wrap items-baseline gap-x-1.5">
                            {acf.price && <span className="text-[24px] font-black leading-none text-accent"><Preco valor={acf.price} /></span>}
                            {desconto !== null && <SeloDesconto percentual={desconto} tamanho="md" />}
                            {acf.original_price && desconto !== null && <span className="text-[11px] text-muted line-through">{acf.original_price}</span>}
                        </span>
                    </span>
                </span>
                <span className="mx-3 mt-3 flex items-center justify-center gap-2 rounded-lg bg-[#e91562] py-2.5 text-[14px] font-black text-white transition-[filter] group-hover:brightness-110">
                    {chamadaDaLoja(acf.store)} <ExternalLink size={14} aria-hidden />
                </span>
                <span className="block px-3 py-2 text-center text-[10px] text-foreground-subtle">Link de afiliado: o HallyuHub pode receber comissão.</span>
            </LinkExterno>
        </aside>
    )
}
